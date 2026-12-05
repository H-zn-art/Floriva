import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Next.js 16+ menggunakan "proxy" sebagai nama fungsi (bukan "middleware")
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Route yang butuh auth
  const isAdminRoute = pathname.startsWith('/admin') && pathname !== '/admin/login';
  const isStafRoute = pathname.startsWith('/staf') && pathname !== '/staf/login';

  // Cek token dari cookie
  const token = request.cookies.get('floriva_token')?.value;

  if (isAdminRoute && !token) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  if (isStafRoute && !token) {
    return NextResponse.redirect(new URL('/staf/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/staf/:path*'],
};
