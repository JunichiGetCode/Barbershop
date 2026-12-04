import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';
import {
  checkRateLimit,
  getClientIp,
  getCookieBaseOptions,
  isValidEmail,
} from '@/lib/security';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`customer-login:${ip}`, 20, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan login. Coba lagi dalam ${Math.ceil(limit.retryAfterSec / 60)} menit.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.toLowerCase().trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password || !isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Email dan password yang valid wajib diisi' },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { email },
    });

    if (!customer) {
      return NextResponse.json(
        { error: 'Email atau password salah!' },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(password, customer.password);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Email atau password salah!' },
        { status: 401 }
      );
    }

    const token = await signToken({
      id: customer.id,
      email: customer.email,
      name: customer.nama,
      role: 'customer',
    });

    const response = NextResponse.json({
      message: 'Login berhasil',
      customer: {
        id: customer.id,
        nama: customer.nama,
        email: customer.email,
        no_hp: customer.no_hp,
        role: 'customer',
      },
    });

    response.cookies.set({
      ...getCookieBaseOptions(),
      name: 'customer_token',
      value: token,
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error('Customer login error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    );
  }
}
