import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nama, email, no_hp, password } = body;

    if (!nama || !email || !password || !no_hp) {
      return NextResponse.json(
        { error: 'Semua kolom (Nama, Email, No HP, Password) wajib diisi' },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await prisma.customer.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar. Silakan gunakan email lain atau login.' },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const customer = await prisma.customer.create({
      data: {
        nama: nama.trim(),
        email: cleanEmail,
        no_hp: no_hp.trim(),
        password: hashedPassword,
      },
    });

    const token = await signToken({
      id: customer.id,
      email: customer.email,
      name: customer.nama,
      role: 'customer',
    });

    const response = NextResponse.json({
      message: 'Registrasi berhasil',
      customer: {
        id: customer.id,
        nama: customer.nama,
        email: customer.email,
        no_hp: customer.no_hp,
        role: 'customer',
      },
    });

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
    console.error('Customer register error:', error);
    return NextResponse.json(
      { error: 'Gagal melakukan pendaftaran. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
