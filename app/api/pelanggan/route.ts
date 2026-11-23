import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.pelanggan.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data pelanggan' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nama, no_hp } = body;

    if (!nama || !no_hp) {
      return NextResponse.json({ error: 'Nama dan nomor HP wajib diisi' }, { status: 400 });
    }

    const baru = await prisma.pelanggan.create({
      data: {
        nama: String(nama).trim(),
        no_hp: String(no_hp).trim(),
      },
    });

    return NextResponse.json(baru, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menambahkan pelanggan' }, { status: 500 });
  }
}
