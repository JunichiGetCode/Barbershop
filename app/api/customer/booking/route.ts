import { NextResponse } from 'next/server';
import { getSessionCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  ACTIVE_BOOKING_STATUSES,
  CLOSING_TIME,
  OPENING_TIME,
  getTodayWibDateStr,
  isValidDateStr,
  isValidTimeSlot,
  normalizeTimeInput,
  parsePositiveIntId,
} from '@/lib/security';

export async function GET() {
  const session = await getSessionCustomer();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const bookings = await prisma.booking.findMany({
      where: { customerId: session.id },
      include: {
        layanan: true,
        barber: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error('Fetch customer bookings error:', error);
    return NextResponse.json({ error: 'Gagal mengambil riwayat booking' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSessionCustomer();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const numLayananId = parsePositiveIntId(body.layananId);
    const numBarberId = parsePositiveIntId(body.barberId);
    const tanggal = typeof body.tanggal === 'string' ? body.tanggal.trim() : '';
    const rawJam = typeof body.jam === 'string' ? body.jam.trim() : '';
    const jam = normalizeTimeInput(rawJam) || '';
    const catatan =
      typeof body.catatan === 'string' && body.catatan.trim()
        ? body.catatan.trim().slice(0, 300)
        : null;

    if (!numLayananId || !numBarberId || !tanggal || !jam) {
      return NextResponse.json(
        { error: 'Layanan, Kapster/Barber, Tanggal, dan Jam wajib dipilih' },
        { status: 400 }
      );
    }

    if (!isValidDateStr(tanggal)) {
      return NextResponse.json({ error: 'Format tanggal booking tidak valid' }, { status: 400 });
    }

    if (tanggal < getTodayWibDateStr()) {
      return NextResponse.json(
        { error: 'Tanggal kunjungan tidak boleh di masa lalu' },
        { status: 400 }
      );
    }

    if (!isValidTimeSlot(jam)) {
      return NextResponse.json(
        {
          error: `Jam kedatangan tidak valid. Pilih atau ketik jam operasional (${OPENING_TIME} - ${CLOSING_TIME} WIB).`,
        },
        { status: 400 }
      );
    }

    const newBooking = await prisma.$transaction(async (tx) => {
      const [customerExists, layanan, barber] = await Promise.all([
        tx.customer.findUnique({ where: { id: session.id }, select: { id: true } }),
        tx.layanan.findUnique({ where: { id: numLayananId } }),
        tx.barber.findUnique({ where: { id: numBarberId } }),
      ]);

      if (!customerExists) {
        throw new Error('ACCOUNT_NOT_FOUND');
      }
      if (!layanan) {
        throw new Error('INVALID_LAYANAN');
      }
      if (!barber) {
        throw new Error('INVALID_BARBER');
      }

      // Cek bentrok slot aktif untuk kapster, tanggal, dan jam yang sama
      const conflict = await tx.booking.findFirst({
        where: {
          barberId: numBarberId,
          tanggal,
          jam,
          status: { in: [...ACTIVE_BOOKING_STATUSES] },
        },
        select: { id: true },
      });

      if (conflict) {
        throw new Error(`SLOT_CONFLICT:${jam}`);
      }

      const dateCode = tanggal.replace(/-/g, '');
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const kode_booking = `BKG-${dateCode}-${randomSuffix}`;

      return tx.booking.create({
        data: {
          kode_booking,
          customerId: session.id,
          layananId: numLayananId,
          barberId: numBarberId,
          tanggal,
          jam,
          catatan,
          status: 'Menunggu Konfirmasi',
        },
        include: {
          layanan: true,
          barber: true,
        },
      });
    });

    return NextResponse.json(
      {
        message: 'Booking berhasil diajukan',
        booking: newBooking,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'ACCOUNT_NOT_FOUND') {
        return NextResponse.json({ error: 'Sesi pelanggan tidak valid. Silakan login ulang.' }, { status: 401 });
      }
      if (error.message === 'INVALID_LAYANAN') {
        return NextResponse.json({ error: 'Layanan yang dipilih tidak tersedia' }, { status: 400 });
      }
      if (error.message === 'INVALID_BARBER') {
        return NextResponse.json({ error: 'Kapster yang dipilih tidak tersedia' }, { status: 400 });
      }
      if (error.message.startsWith('SLOT_CONFLICT:')) {
        const conflictJam = error.message.slice('SLOT_CONFLICT:'.length);
        return NextResponse.json(
          {
            error: `Jam ${conflictJam} WIB sudah di-book oleh pelanggan lain untuk kapster ini. Silakan pilih jam atau kapster lain.`,
          },
          { status: 409 }
        );
      }
    }
    console.error('Create booking error:', error);
    return NextResponse.json({ error: 'Gagal membuat booking' }, { status: 500 });
  }
}
