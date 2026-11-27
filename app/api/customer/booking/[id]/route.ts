import { NextResponse } from 'next/server';
import { getSessionCustomer } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionCustomer();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const bookingId = parseInt(id, 10);

    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!existing || existing.customerId !== session.id) {
      return NextResponse.json({ error: 'Data reservasi tidak ditemukan' }, { status: 404 });
    }

    const body = await request.json();
    const { action, layananId, barberId, tanggal, jam, catatan } = body;

    if (action === 'cancel') {
      if (existing.status === 'Selesai') {
        return NextResponse.json(
          { error: 'Reservasi yang sudah selesai tidak dapat dibatalkan' },
          { status: 400 }
        );
      }

      const cancelled = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: 'Dibatalkan' },
        include: { layanan: true, barber: true },
      });

      return NextResponse.json({ booking: cancelled });
    }

    if (existing.status !== 'Menunggu Konfirmasi') {
      return NextResponse.json(
        { error: 'Hanya reservasi berstatus Menunggu Konfirmasi yang dapat diubah' },
        { status: 400 }
      );
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        layananId: layananId ? Number(layananId) : existing.layananId,
        barberId: barberId ? Number(barberId) : existing.barberId,
        tanggal: tanggal ? String(tanggal) : existing.tanggal,
        jam: jam ? String(jam) : existing.jam,
        catatan: catatan !== undefined ? (catatan ? String(catatan).trim() : null) : existing.catatan,
      },
      include: { layanan: true, barber: true },
    });

    return NextResponse.json({ booking: updated });
  } catch (error) {
    console.error('Customer update booking error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui reservasi' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionCustomer();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const bookingId = parseInt(id, 10);

    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!existing || existing.customerId !== session.id) {
      return NextResponse.json({ error: 'Data reservasi tidak ditemukan' }, { status: 404 });
    }

    await prisma.booking.delete({ where: { id: bookingId } });
    return NextResponse.json({ message: 'Riwayat reservasi berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus reservasi' }, { status: 500 });
  }
}
