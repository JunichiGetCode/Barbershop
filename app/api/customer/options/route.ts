import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  ACTIVE_BOOKING_STATUSES,
  isValidDateStr,
  parsePositiveIntId,
} from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const barberId = parsePositiveIntId(searchParams.get('barberId'));
    const tanggal = searchParams.get('tanggal')?.trim() || '';
    const excludeBookingId = parsePositiveIntId(searchParams.get('excludeBookingId'));

    const [layanans, barbers, activeBookings] = await Promise.all([
      prisma.layanan.findMany({
        orderBy: { harga: 'asc' },
      }),
      prisma.barber.findMany({
        orderBy: { nama: 'asc' },
      }),
      barberId && isValidDateStr(tanggal)
        ? prisma.booking.findMany({
            where: {
              barberId,
              tanggal,
              status: { in: [...ACTIVE_BOOKING_STATUSES] },
              ...(excludeBookingId ? { id: { not: excludeBookingId } } : {}),
            },
            select: { jam: true },
          })
        : Promise.resolve([]),
    ]);

    const bookedSlots = Array.from(new Set(activeBookings.map((b) => b.jam))).sort();

    return NextResponse.json({
      layanans,
      barbers,
      bookedSlots,
    });
  } catch (error) {
    console.error('Customer options error:', error);
    return NextResponse.json({ error: 'Gagal memuat opsi booking' }, { status: 500 });
  }
}
