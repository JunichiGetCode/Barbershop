import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.produk.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data produk' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nama_produk, harga, stok } = body;

    if (!nama_produk || harga === undefined || stok === undefined) {
      return NextResponse.json({ error: 'Nama produk, harga, dan stok wajib diisi' }, { status: 400 });
    }

    const hargaNum = parseInt(harga, 10);
    const stokNum = parseInt(stok, 10);

    if (isNaN(hargaNum) || hargaNum < 0 || isNaN(stokNum) || stokNum < 0) {
      return NextResponse.json({ error: 'Harga dan stok harus berupa angka valid (>= 0)' }, { status: 400 });
    }

    const baru = await prisma.produk.create({
      data: {
        nama_produk: String(nama_produk).trim(),
        harga: hargaNum,
        stok: stokNum,
      },
    });

    return NextResponse.json(baru, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menambahkan produk' }, { status: 500 });
  }
}
