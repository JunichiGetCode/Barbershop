import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const data = await prisma.layanan.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Gagal mengambil data layanan' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
    const { harga } = body;

    if (!nama || harga === undefined || harga === null) {
      return NextResponse.json({ error: 'Nama dan harga wajib diisi' }, { status: 400 });
    }

    const hargaNum = parseInt(String(harga), 10);
    if (isNaN(hargaNum) || hargaNum < 0) {
      return NextResponse.json({ error: 'Harga harus berupa angka valid (>= 0)' }, { status: 400 });
    }

    const baru = await prisma.layanan.create({
      data: { nama: nama.slice(0, 120), harga: hargaNum },
    });

    return NextResponse.json(baru, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Gagal menambahkan layanan' }, { status: 500 });
  }
}
