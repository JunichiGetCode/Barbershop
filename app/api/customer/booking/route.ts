import { NextResponse } from 'next/server';
import { getSessionCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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
    const { layananId, barberId, tanggal, jam, catatan } = body;

    if (!layananId || !barberId || !tanggal || !jam) {
      return NextResponse.json(
        { error: 'Layanan, Kapster/Barber, Tanggal, dan Jam wajib dipilih' },
        { status: 400 }
      );
    }

    const numLayananId = Number(layananId);
    const numBarberId = Number(barberId);

    const [layanan, barber] = await Promise.all([
      prisma.layanan.findUnique({ where: { id: numLayananId } }),
      prisma.barber.findUnique({ where: { id: numBarberId } }),
    ]);

    if (!layanan) {
      return NextResponse.json({ error: 'Layanan yang dipilih tidak valid' }, { status: 400 });
    }
    if (!barber) {
      return NextResponse.json({ error: 'Kapster yang dipilih tidak valid' }, { status: 400 });
    }

    // Generate unique booking code: BKG-YYYYMMDD-XXXX
    const dateCode = tanggal.replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const kode_booking = `BKG-${dateCode}-${randomSuffix}`;

    const newBooking = await prisma.booking.create({
      data: {
        kode_booking,
        customerId: session.id,
        layananId: numLayananId,
        barberId: numBarberId,
        tanggal,
        jam,
        catatan: catatan ? String(catatan).trim() : null,
        status: 'Menunggu Konfirmasi',
      },
      include: {
        layanan: true,
        barber: true,
      },
    });

    return NextResponse.json(
      {
        message: 'Booking berhasil diajukan',
        booking: newBooking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create booking error:', error);
    return NextResponse.json({ error: 'Gagal membuat booking' }, { status: 500 });
  }
}
