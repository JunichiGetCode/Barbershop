import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const data = await prisma.produk.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Gagal mengambil data produk' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const nama_produk = typeof body.nama_produk === 'string' ? body.nama_produk.trim() : '';
    const { harga, stok } = body;

    if (!nama_produk || harga === undefined || stok === undefined) {
      return NextResponse.json({ error: 'Nama produk, harga, dan stok wajib diisi' }, { status: 400 });
    }

    const hargaNum = parseInt(String(harga), 10);
    const stokNum = parseInt(String(stok), 10);

    if (isNaN(hargaNum) || hargaNum < 0 || isNaN(stokNum) || stokNum < 0) {
      return NextResponse.json({ error: 'Harga dan stok harus berupa angka valid (>= 0)' }, { status: 400 });
    }

    const baru = await prisma.produk.create({
      data: {
        nama_produk: nama_produk.slice(0, 120),
        harga: hargaNum,
        stok: stokNum,
      },
    });

    return NextResponse.json(baru, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menambahkan produk' }, { status: 500 });
  }
}
