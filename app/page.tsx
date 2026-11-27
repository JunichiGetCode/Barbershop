import React from 'react';
import os from 'os';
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

  const serverHost = process.env.SERVER_NAME || os.hostname() || 'web-01';

  return (
    <LandingContent
      layanans={layanans}
      barbers={barbers}
      produks={produks}
      customerName={sessionCustomer?.name || null}
      serverHost={serverHost}
    />
  );
}
