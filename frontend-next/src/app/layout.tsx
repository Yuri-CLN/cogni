import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { cookies } from 'next/headers';
import { type ReactNode, Suspense } from 'react';
import '@radix-ui/themes/styles.css';
import '@/styles/app.scss';
import '@/styles/custom-elements.css';
// eslint-disable-next-line import/order
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { AppLayout } from '@/components/Layout';
import { SessionProvider } from '@/components/Session';
import { RadixThemeWrapper } from '@/components/Theme/RadixThemeWrapper';
import { ToastContainer as Toaster } from '@/components/Toaster';
import { PageTitle } from '@/components/ui';
import { AppDataProvider } from '@/context/AppDataContext';
import { ThemePreferencesProvider } from '@/context/ThemePreferencesContext';
import { loadThemePreferencesFromCookies } from '@/hooks/useRadixThemePreferences';
import { decodeToken } from '@/lib/auth-utils';
import { ReactQueryProvider } from '@/providers/QueryProvider';
import { ReduxProvider } from '@/providers/ReduxProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { OrgUserInitializer } from '@/services/initializers/orgUserInitializer';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  description: 'CogDebrief is a platform for managing cognitive debriefing',
  icons: {
    icon: [
      {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        url: '/apple-touch-icon.png',
      },
      // { rel: 'manifest', url: '/site.webmanifest' },
      {
        type: 'image/svg+xml',
        media: '(prefers-color-scheme: dark)',
        url: '/favicon-dark.svg',
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '96x96',
        url: '/favicon-dark-96x96.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        rel: 'shortcut icon',
        url: '/favicon-dark.ico',
        media: '(prefers-color-scheme: dark)',
      },
      {
        type: 'image/svg+xml',
        media: '(prefers-color-scheme: light)',
        url: '/favicon.svg',
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '96x96',
        url: '/favicon-96x96.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        rel: 'shortcut icon',
        url: '/favicon.ico',
        media: '(prefers-color-scheme: light)',
      },
    ],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;
  const decoded = token ? decodeToken(token) : null;
  const modules = decoded?.modules
    ? (Object.keys(decoded.modules) as Array<keyof typeof decoded.modules>).filter(
        (key) => decoded.modules?.[key],
      )
    : [];

  // Load theme preferences from cookies on server for SSR hydration consistency
  const themePreferencesCookie = cookieStore.get('radix-theme-preferences')?.value;
  const initialThemePreferences = loadThemePreferencesFromCookies(themePreferencesCookie);

  return (
    <html lang='en' suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable}`}
        style={{
          WebkitFontSmoothing: 'antialiased',
          background: 'var(--background)',
          color: 'var(--foreground)',
        }}
      >
        <ReactQueryProvider>
          <NextThemesProvider attribute='class' defaultTheme='system' enableSystem>
            <ThemePreferencesProvider initialPreferences={initialThemePreferences}>
              <RadixThemeWrapper>
                <ThemeProvider>
                  <AppDataProvider>
                    <ReduxProvider>
                      <Suspense>
                        <OrgUserInitializer />
                      </Suspense>
                      <SessionProvider>
                        <PageTitle />
                        <AppLayout modules={modules}>{children}</AppLayout>
                        <Toaster />
                      </SessionProvider>
                    </ReduxProvider>
                  </AppDataProvider>
                </ThemeProvider>
              </RadixThemeWrapper>
            </ThemePreferencesProvider>
          </NextThemesProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
