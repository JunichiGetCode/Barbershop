import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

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
  } catch {
    return NextResponse.json({ error: 'Gagal mengambil data laporan' }, { status: 500 });
  }
}
