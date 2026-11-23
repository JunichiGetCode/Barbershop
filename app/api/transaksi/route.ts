import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.transaksi.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data transaksi' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let { kode_transaksi, total_bayar } = body;

    // Otomatis generate kode transaksi jika tidak disediakan
    if (!kode_transaksi) {
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      kode_transaksi = `TRX-${dateStr}-${randomNum}`;
    }

    if (total_bayar === undefined || total_bayar === null) {
      return NextResponse.json({ error: 'Total bayar wajib diisi' }, { status: 400 });
    }

    const totalNum = parseInt(total_bayar, 10);
    if (isNaN(totalNum) || totalNum < 0) {
      return NextResponse.json({ error: 'Total bayar harus berupa nominal valid (>= 0)' }, { status: 400 });
    }

    // Cek duplikasi kode transaksi
    const existing = await prisma.transaksi.findUnique({
      where: { kode_transaksi },
    });
    if (existing) {
      return NextResponse.json({ error: 'Kode transaksi sudah ada, gunakan kode lain' }, { status: 400 });
    }

    const baru = await prisma.transaksi.create({
      data: {
        kode_transaksi,
        total_bayar: totalNum,
      },
    });

    return NextResponse.json(baru, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menambahkan transaksi' }, { status: 500 });
  }
}
