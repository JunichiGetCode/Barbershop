import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';
import {
  checkRateLimit,
  getClientIp,
  getCookieBaseOptions,
  isValidEmail,
  isValidPhone,
} from '@/lib/security';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`customer-register:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak percobaan pendaftaran. Coba lagi dalam ${Math.ceil(limit.retryAfterSec / 60)} menit.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
    const email = typeof body.email === 'string' ? body.email.toLowerCase().trim() : '';
    const no_hp = typeof body.no_hp === 'string' ? body.no_hp.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!nama || !email || !password || !no_hp) {
      return NextResponse.json(
        { error: 'Semua kolom (Nama, Email, No HP, Password) wajib diisi' },
        { status: 400 }
      );
    }

    if (nama.length < 2 || nama.length > 100) {
      return NextResponse.json(
        { error: 'Nama lengkap harus terdiri dari 2–100 karakter' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Format alamat email tidak valid' },
        { status: 400 }
      );
    }

    if (!isValidPhone(no_hp)) {
      return NextResponse.json(
        { error: 'Nomor WhatsApp / HP harus terdiri dari 9–15 digit angka' },
        { status: 400 }
      );
    }

    if (password.length < 6 || password.length > 100) {
      return NextResponse.json(
        { error: 'Kata sandi minimal 6 karakter' },
        { status: 400 }
      );
    }

    const existing = await prisma.customer.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar. Silakan gunakan email lain atau login.' },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const customer = await prisma.$transaction(async (tx) => {
      const created = await tx.customer.create({
        data: {
          nama,
          email,
          no_hp,
          password: hashedPassword,
        },
      });

      // Sinkronkan kontak pelanggan ke buku kontak Admin/POS jika nomor belum ada
      const existingPelanggan = await tx.pelanggan.findFirst({
        where: { no_hp },
      });
      if (!existingPelanggan) {
        await tx.pelanggan.create({
          data: { nama, no_hp },
        });
      }

      return created;
    });

    const token = await signToken({
      id: customer.id,
      email: customer.email,
      name: customer.nama,
      role: 'customer',
    });

    const response = NextResponse.json(
      {
        message: 'Registrasi berhasil',
        customer: {
          id: customer.id,
          nama: customer.nama,
          email: customer.email,
          no_hp: customer.no_hp,
          role: 'customer',
        },
      },
      { status: 201 }
    );

    response.cookies.set({
      ...getCookieBaseOptions(),
      name: 'customer_token',
      value: token,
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
