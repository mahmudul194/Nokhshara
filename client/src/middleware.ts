import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { ADMIN_BASE } from '@/lib/admin-path';

const STANDARD_PROTECTED = ['/account', '/vendor'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/vendor/register') {
    return NextResponse.next();
  }

  // Block direct /admin* discovery with 404
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return NextResponse.rewrite(new URL('/__not_found_404__', request.url));
  }

  const isSecretAdmin = pathname === ADMIN_BASE || pathname.startsWith(`${ADMIN_BASE}/`);
  const isStandardProtected = STANDARD_PROTECTED.some((prefix) => pathname.startsWith(prefix));

  if (!isSecretAdmin && !isStandardProtected) {
    return NextResponse.next();
  }

  const token = request.cookies.get('access_token')?.value;
  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const secret = new TextEncoder().encode(
      process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-production-32chars',
    );
    const { payload } = await jwtVerify(token, secret);
    const role = payload.role as string | undefined;

    if (isSecretAdmin) {
      if (role !== 'admin') {
        return NextResponse.redirect(
          new URL(role === 'vendor' ? '/vendor/dashboard' : '/account', request.url),
        );
      }
      const subPath = pathname.slice(ADMIN_BASE.length);
      const internalTarget = !subPath || subPath === '/' ? '/admin/dashboard' : `/admin${subPath}`;
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = internalTarget;
      return NextResponse.rewrite(rewriteUrl);
    }

    if (pathname.startsWith('/vendor') && role !== 'vendor' && role !== 'admin') {
      return NextResponse.redirect(new URL('/account', request.url));
    }

    if (pathname.startsWith('/account') && !role) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
  } catch {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images|fonts).*)'],
};
