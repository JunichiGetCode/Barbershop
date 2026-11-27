import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SECRET_KEY = process.env.JWT_SECRET || 'barbershop-super-secret-jwt-key-2026';
const key = new TextEncoder().encode(SECRET_KEY);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminToken = request.cookies.get('auth_token')?.value;
  const customerToken = request.cookies.get('customer_token')?.value;

  // 1. Allow public root page
  if (pathname === '/') {
    return NextResponse.next();
  }

  // 2. Admin Login Gateway
  if (pathname === '/admin/login') {
    if (adminToken) {
      try {
        const { payload } = await jwtVerify(adminToken, key, { algorithms: ['HS256'] });
        if (payload.role !== 'customer') {
          return NextResponse.redirect(new URL('/admin/dashboard', request.url));
        }
      } catch {
        // invalid token
      }
    }
    return NextResponse.next();
  }

  // 3. Admin Protected Pages (/admin/...)
  if (pathname.startsWith('/admin')) {
    if (!adminToken) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    try {
      const { payload } = await jwtVerify(adminToken, key, { algorithms: ['HS256'] });
      if (payload.role === 'customer') {
        return NextResponse.redirect(new URL('/admin/login', request.url));
      }
      return NextResponse.next();
    } catch {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // 4. Customer Login & Register Pages
  if (pathname === '/customer/login' || pathname === '/customer/register') {
    if (customerToken) {
      try {
        const { payload } = await jwtVerify(customerToken, key, { algorithms: ['HS256'] });
        if (payload.role === 'customer') {
          return NextResponse.redirect(new URL('/customer/booking', request.url));
        }
      } catch {
        // invalid token
      }
    }
    return NextResponse.next();
  }

  // 5. Customer Protected Pages (/customer/...)
  if (pathname.startsWith('/customer')) {
    if (!customerToken) {
      return NextResponse.redirect(new URL('/customer/login', request.url));
    }
    try {
      const { payload } = await jwtVerify(customerToken, key, { algorithms: ['HS256'] });
      if (payload.role !== 'customer') {
        return NextResponse.redirect(new URL('/customer/login', request.url));
      }
      return NextResponse.next();
    } catch {
      return NextResponse.redirect(new URL('/customer/login', request.url));
    }
  }

  // 6. Customer API protection (/api/customer/...)
  if (
    pathname.startsWith('/api/customer/') &&
    !pathname.startsWith('/api/customer/auth/login') &&
    !pathname.startsWith('/api/customer/auth/register') &&
    !pathname.startsWith('/api/customer/options')
  ) {
    if (!customerToken) {
      return NextResponse.json({ error: 'Unauthorized customer' }, { status: 401 });
    }
    try {
      const { payload } = await jwtVerify(customerToken, key, { algorithms: ['HS256'] });
      if (payload.role !== 'customer') {
        return NextResponse.json({ error: 'Invalid customer token' }, { status: 401 });
      }
      return NextResponse.next();
    } catch {
      return NextResponse.json({ error: 'Unauthorized customer' }, { status: 401 });
    }
  }

  // 7. Admin API protection (/api/...)
  if (
    pathname.startsWith('/api/') &&
    !pathname.startsWith('/api/auth/') &&
    !pathname.startsWith('/api/customer/') &&
    !pathname.startsWith('/api/health')
  ) {
    if (!adminToken) {
      return NextResponse.json({ error: 'Unauthorized admin' }, { status: 401 });
    }
    try {
      const { payload } = await jwtVerify(adminToken, key, { algorithms: ['HS256'] });
      if (payload.role === 'customer') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      return NextResponse.next();
    } catch {
      return NextResponse.json({ error: 'Unauthorized admin' }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/customer/:path*', '/api/:path*'],
};
