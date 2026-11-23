import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const transaksi = await prisma.transaksi.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const totalPendapatan = transaksi.reduce((acc, curr) => acc + curr.total_bayar, 0);

    return NextResponse.json({
      transaksi,
      totalPendapatan,
      totalTransaksi: transaksi.length,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil data laporan' }, { status: 500 });
  }
}
