import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

export async function GET() {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const [
      totalPelanggan,
      totalBarber,
      totalLayanan,
      totalProduk,
      totalTransaksi,
      totalBooking,
      bookingMenunggu,
      omzetAgg,
      transaksiTerbaru,
    ] = await Promise.all([
      prisma.pelanggan.count(),
      prisma.barber.count(),
      prisma.layanan.count(),
      prisma.produk.count(),
      prisma.transaksi.count(),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'Menunggu Konfirmasi' } }),
      prisma.transaksi.aggregate({ _sum: { total_bayar: true } }),
      prisma.transaksi.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return NextResponse.json({
      totalPelanggan,
      totalBarber,
      totalLayanan,
      totalProduk,
      totalTransaksi,
      totalBooking,
      bookingMenunggu,
      totalPendapatan: omzetAgg._sum.total_bayar || 0,
      transaksiTerbaru,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data dashboard' },
      { status: 500 }
    );
  }
}
