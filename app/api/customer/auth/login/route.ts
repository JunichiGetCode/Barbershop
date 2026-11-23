import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email dan password wajib diisi' },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { email: email.toLowerCase().trim() },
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

    // Set HTTP-Only Cookie for Customer
    response.cookies.set({
      name: 'customer_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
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
