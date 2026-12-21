import React from 'react';
import { prisma } from '@/lib/prisma';
import { getSessionCustomer } from '@/lib/auth';
import LandingContent from '@/components/LandingContent';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [layanans, barbers, produks, sessionCustomer] = await Promise.all([
    prisma.layanan.findMany({ orderBy: { id: 'asc' } }),
    prisma.barber.findMany({ orderBy: { id: 'asc' } }),
    prisma.produk.findMany({ orderBy: { id: 'asc' } }),
    getSessionCustomer(),
  ]);

  return (
    <LandingContent
      layanans={layanans}
      barbers={barbers}
      produks={produks}
      customerName={sessionCustomer?.name || null}
    />
  );
}
