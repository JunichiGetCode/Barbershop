import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [layanans, barbers] = await Promise.all([
      prisma.layanan.findMany({
        orderBy: { harga: 'asc' },
      }),
      prisma.barber.findMany({
        orderBy: { nama: 'asc' },
      }),
    ]);

    return NextResponse.json({
      layanans,
      barbers,
    });
  } catch (error) {
    console.error('Customer options error:', error);
    return NextResponse.json({ error: 'Gagal memuat opsi booking' }, { status: 500 });
  }
}
