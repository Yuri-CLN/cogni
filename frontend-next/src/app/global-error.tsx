'use client';

import { Theme as RadixTheme } from '@radix-ui/themes';
import { IconAlertTriangle, IconRefresh } from '@tabler/icons-react';
import { Geist, Geist_Mono } from 'next/font/google';
import Link from 'next/link';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { SidebarLogo } from '@/components/Layout';
import { Button, EmptyContent } from '@/components/ui';
import '@radix-ui/themes/styles.css';
import '@/styles/app.scss';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export default function GlobalError() {
  return (
    <html lang='en' suppressHydrationWarning>
      <head>
        <meta charSet='utf-8' />
        <meta name='viewport' content='width=device-width, initial-scale=1' />
        <title>Something went wrong</title>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable}`}
        style={{
          margin: 0,
          padding: 0,
          WebkitFontSmoothing: 'antialiased',
          background: 'var(--background)',
          color: 'var(--foreground)',
        }}
      >
        <NextThemesProvider attribute='class' defaultTheme='system' enableSystem>
          <RadixTheme appearance='inherit' accentColor='blue' grayColor='gray' radius='large'>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                minHeight: '100vh',
                background: 'var(--gray-1)',
              }}
            >
              {/* Header with Logo */}
              <header
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 24px',
                  borderBottom: '1px solid var(--gray-6)',
                  background: 'var(--color-panel)',
                }}
              >
                <Link
                  href='/'
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    textDecoration: 'none',
                    color: 'var(--gray-12)',
                    fontSize: '12px',
                  }}
                >
                  <SidebarLogo
                    width={118}
                    height={25}
                    style={{
                      fill: 'var(--gray-12)',
                      width: '11.8em',
                      height: '2.5em',
                    }}
                  />
                </Link>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Button
                    variant='surface'
                    size='small'
                    startIcon={<IconRefresh />}
                    onClick={() => window.location.reload()}
                  >
                    Refresh Page
                  </Button>
                  <Button variant='contained' color='primary' size='small' asChild>
                    <Link href='/'>Go Home</Link>
                  </Button>
                </div>
              </header>

              {/* Main Content */}
              <main
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '40px 20px',
                }}
              >
                <EmptyContent
                  withIconBox
                  title='Something went wrong'
                  description='A critical error occurred. Please refresh the page or contact support if the problem persists.'
                  icon={<IconAlertTriangle />}
                  state='error'
                  size='large'
                >
                  <Button
                    variant='contained'
                    color='secondary'
                    startIcon={<IconRefresh />}
                    onClick={() => window.location.reload()}
                  >
                    Refresh Page
                  </Button>
                </EmptyContent>
              </main>

              {/* Footer */}
              <footer
                style={{
                  padding: '16px 24px',
                  // borderTop: '1px solid var(--gray-6)',
                  // background: 'var(--color-panel)',
                  textAlign: 'center',
                  color: 'var(--gray-11)',
                  fontSize: '14px',
                }}
              >
                © 2025 Cliniphai. All rights reserved.
              </footer>
            </div>
          </RadixTheme>
        </NextThemesProvider>
      </body>
    </html>
  );
}
