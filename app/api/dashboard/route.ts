import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [
      totalPelanggan,
      totalBarber,
      totalLayanan,
      totalProduk,
      totalTransaksi,
      transaksiTerbaru,
    ] = await Promise.all([
      prisma.pelanggan.count(),
      prisma.barber.count(),
      prisma.layanan.count(),
      prisma.produk.count(),
      prisma.transaksi.count(),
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
