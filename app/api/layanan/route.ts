import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.layanan.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data layanan' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nama, harga } = body;

    if (!nama || harga === undefined || harga === null) {
      return NextResponse.json({ error: 'Nama dan harga wajib diisi' }, { status: 400 });
    }

    const hargaNum = parseInt(harga, 10);
    if (isNaN(hargaNum) || hargaNum < 0) {
      return NextResponse.json({ error: 'Harga harus berupa angka valid' }, { status: 400 });
    }

    const baru = await prisma.layanan.create({
      data: {
        nama: String(nama).trim(),
        harga: hargaNum,
      },
    });

    return NextResponse.json(baru, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menambahkan layanan' }, { status: 500 });
  }
}
