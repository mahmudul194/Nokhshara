import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const PROTECTED_PREFIXES = ['/account', '/vendor', '/admin'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/vendor/register') {
    return NextResponse.next();
  }

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (!isProtected) {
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

    if (pathname.startsWith('/admin') && role !== 'admin') {
      return NextResponse.redirect(
        new URL(role === 'vendor' ? '/vendor/dashboard' : '/account', request.url),
      );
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
  matcher: ['/account/:path*', '/vendor/:path*', '/admin/:path*'],
};
