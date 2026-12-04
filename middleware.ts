import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SECRET_KEY = process.env.JWT_SECRET || 'barbershop-super-secret-jwt-key-2026';
const key = new TextEncoder().encode(SECRET_KEY);

async function verifyRole(token: string | undefined, expectedRole: 'admin' | 'customer'): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    return payload.role === expectedRole && typeof payload.id === 'number';
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const adminToken = request.cookies.get('auth_token')?.value;
  const customerToken = request.cookies.get('customer_token')?.value;

  // 1. Allow public root page & health probe
  if (pathname === '/' || pathname === '/api/health') {
    return NextResponse.next();
  }

  // 2. Admin Login Gateway
  if (pathname === '/admin/login') {
    if (await verifyRole(adminToken, 'admin')) {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    return NextResponse.next();
  }

  // 3. Admin Protected Pages (/admin/...)
  if (pathname.startsWith('/admin')) {
    if (!(await verifyRole(adminToken, 'admin'))) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    return NextResponse.next();
  }

  // 4. Customer Login & Register Pages
  if (pathname === '/customer/login' || pathname === '/customer/register') {
    if (await verifyRole(customerToken, 'customer')) {
      return NextResponse.redirect(new URL('/customer/booking', request.url));
    }
    return NextResponse.next();
  }

  // 5. Customer Protected Pages (/customer/...)
  if (pathname.startsWith('/customer')) {
    if (!(await verifyRole(customerToken, 'customer'))) {
      return NextResponse.redirect(new URL('/customer/login', request.url));
    }
    return NextResponse.next();
  }

  // 6. Customer API protection (/api/customer/...)
  if (
    pathname.startsWith('/api/customer/') &&
    !pathname.startsWith('/api/customer/auth/login') &&
    !pathname.startsWith('/api/customer/auth/register') &&
    !pathname.startsWith('/api/customer/auth/logout') &&
    !pathname.startsWith('/api/customer/options')
  ) {
    if (!(await verifyRole(customerToken, 'customer'))) {
      return NextResponse.json({ error: 'Unauthorized customer' }, { status: 401 });
    }
    return NextResponse.next();
  }

  // 7. Admin API protection (/api/...)
  if (
    pathname.startsWith('/api/') &&
    !pathname.startsWith('/api/auth/') &&
    !pathname.startsWith('/api/customer/') &&
    !pathname.startsWith('/api/health')
  ) {
    if (!(await verifyRole(adminToken, 'admin'))) {
      return NextResponse.json({ error: 'Unauthorized admin' }, { status: 401 });
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/customer/:path*', '/api/:path*'],
};
