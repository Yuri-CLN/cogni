import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { decodeToken } from '@/lib/auth-utils';

const ATHENA_URL = process.env.NEXT_PUBLIC_ATHENA_URL || 'http://athena.internal';
const MOCK_AUTH = process.env.NEXT_PUBLIC_MOCK_AUTH === 'true';

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/hermes-api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  if (MOCK_AUTH) {
    const response = NextResponse.next();
    response.cookies.set('access_token', 'mock-token', {
      path: '/',
      secure: false,
      sameSite: 'lax',
      httpOnly: true,
    });
    return response;
  }

  const tokenFromUrl = searchParams.get('token');
  let accessToken = request.cookies.get('access_token')?.value;

  console.log('[CogDebrief] Middleware triggered for', pathname);
  console.log('[CogDebrief] tokenFromUrl:', tokenFromUrl);
  console.log('[CogDebrief] access_token:', accessToken);

  if (tokenFromUrl) {
    const decoded = decodeToken(tokenFromUrl);

    if (decoded) {
      const response = NextResponse.next();

      response.cookies.set('access_token', tokenFromUrl, {
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        httpOnly: true,
      });

      // if (decoded.exp) {
      //   response.cookies.set('access_token_expires_at', (decoded.exp * 1000).toString(), {
      //     path: '/',
      //     secure: process.env.NODE_ENV === 'production',
      //     sameSite: 'lax'
      //   })
      // }
      //
      // if (decoded.organization_uuid) {
      //   response.cookies.set('organization_uuid', String(decoded.organization_uuid), {
      //     path: '/',
      //     secure: process.env.NODE_ENV === 'production',
      //     sameSite: 'lax'
      //   })
      // }

      const cleanUrl = new URL(request.url);
      cleanUrl.searchParams.delete('token');
      return NextResponse.redirect(cleanUrl.toString());
    }

    accessToken = tokenFromUrl;
  }

  if (!accessToken) {
    const athenaLoginUrl = new URL('/login', ATHENA_URL);
    athenaLoginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(athenaLoginUrl.toString());
  }

  const decoded = decodeToken(accessToken);

  if (!decoded) {
    const loginUrl = new URL('/login', ATHENA_URL);
    loginUrl.searchParams.set('redirect', pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete('access_token');
    response.cookies.delete('refresh_token');
    // response.cookies.delete('access_token_expires_at')
    // response.cookies.delete('organization_uuid')
    return response;
  }

  // Log successful authentication details
  console.log('✅ [CogDebrief] Authenticated user:', {
    user_id: decoded.user_id,
    organization_uuid: decoded.organization_uuid,
    roles: decoded.user_roles || decoded.roles,
    pathname,
    expires: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : 'unknown',
  });

  // Check if user has access to any of the Athena modules
  // This is common logic for all Athena subprojects (Hermes, CogDebrief, etc.)
  // Users without access are redirected to Athena's system selection page
  const modules = decoded.modules || {};
  const hasAccess = !!modules.client || !!modules.pm;

  if (!hasAccess) {
    return NextResponse.redirect(new URL('/source-choose', ATHENA_URL));
  }

  const response = NextResponse.next();

  // if (decoded.exp) {
  //   response.cookies.set('access_token_expires_at', (decoded.exp * 1000).toString(), {
  //     path: '/',
  //     secure: process.env.NODE_ENV === 'production',
  //     sameSite: 'lax'
  //   })
  // }
  //
  // if (decoded.organization_uuid) {
  //   response.cookies.set('organization_uuid', String(decoded.organization_uuid), {
  //     path: '/',
  //     secure: process.env.NODE_ENV === 'production',
  //     sameSite: 'lax'
  //   })
  // }

  return response;
}

export const config = {
  matcher: ['/', '/((?!api|hermes-api|healthz|_next/static|_next/image|favicon.ico).*)'],
};
