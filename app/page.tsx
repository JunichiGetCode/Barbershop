import React from 'react';
import { prisma } from '@/lib/prisma';
import LandingContent from '@/components/LandingContent';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [layanans, barbers, produks, totalTransaksi, totalPelanggan, totalBooking] =
    await Promise.all([
      prisma.layanan.findMany(),
      prisma.barber.findMany(),
      prisma.produk.findMany(),
      prisma.transaksi.count(),
      prisma.pelanggan.count(),
      prisma.booking.count(),
    ]);

  return (
    <LandingContent
      layanans={layanans}
      barbers={barbers}
      produks={produks}
      totalTransaksi={totalTransaksi}
      totalPelanggan={totalPelanggan}
      totalBooking={totalBooking}
    />
  );
}
