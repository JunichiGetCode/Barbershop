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
    const bookingId = parsePositiveIntId(id);
    if (!bookingId) {
      return NextResponse.json({ error: 'ID reservasi tidak valid' }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!existing || existing.customerId !== session.id) {
      return NextResponse.json({ error: 'Data reservasi tidak ditemukan' }, { status: 404 });
    }

    const body = await request.json();
    const { action } = body;

    if (action === 'cancel') {
      if (existing.status === 'Selesai' || existing.status === 'Dibatalkan') {
        return NextResponse.json(
          { error: 'Reservasi yang sudah selesai atau dibatalkan tidak dapat diubah' },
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

    const nextLayananId =
      body.layananId !== undefined ? parsePositiveIntId(body.layananId) : existing.layananId;
    const nextBarberId =
      body.barberId !== undefined ? parsePositiveIntId(body.barberId) : existing.barberId;
    const nextTanggal =
      typeof body.tanggal === 'string' ? body.tanggal.trim() : existing.tanggal;
    const rawNextJam = typeof body.jam === 'string' ? body.jam.trim() : existing.jam;
    const nextJam = normalizeTimeInput(rawNextJam) || '';
    const nextCatatan =
      body.catatan !== undefined
        ? typeof body.catatan === 'string' && body.catatan.trim()
          ? body.catatan.trim().slice(0, 300)
          : null
        : existing.catatan;

    if (!nextLayananId || !nextBarberId) {
      return NextResponse.json({ error: 'Layanan atau kapster tidak valid' }, { status: 400 });
    }
    if (!isValidDateStr(nextTanggal) || nextTanggal < getTodayWibDateStr()) {
      return NextResponse.json(
        { error: 'Tanggal kunjungan tidak valid atau sudah lewat' },
        { status: 400 }
      );
    }
    if (!isValidTimeSlot(nextJam)) {
      return NextResponse.json(
        {
          error: `Jam kedatangan tidak valid. Gunakan jam operasional (${OPENING_TIME} - ${CLOSING_TIME} WIB).`,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const [layanan, barber, conflict] = await Promise.all([
        tx.layanan.findUnique({ where: { id: nextLayananId }, select: { id: true } }),
        tx.barber.findUnique({ where: { id: nextBarberId }, select: { id: true } }),
        tx.booking.findFirst({
          where: {
            id: { not: bookingId },
            barberId: nextBarberId,
            tanggal: nextTanggal,
            jam: nextJam,
            status: { in: [...ACTIVE_BOOKING_STATUSES] },
          },
          select: { id: true },
        }),
      ]);

      if (!layanan || !barber) {
        throw new Error('INVALID_REF');
      }
      if (conflict) {
        throw new Error(`SLOT_CONFLICT:${nextJam}`);
      }

      return tx.booking.update({
        where: { id: bookingId },
        data: {
          layananId: nextLayananId,
          barberId: nextBarberId,
          tanggal: nextTanggal,
          jam: nextJam,
          catatan: nextCatatan,
        },
        include: { layanan: true, barber: true },
      });
    });

    return NextResponse.json({ booking: updated });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_REF') {
        return NextResponse.json({ error: 'Layanan atau kapster tidak ditemukan' }, { status: 400 });
      }
      if (error.message.startsWith('SLOT_CONFLICT:')) {
        const conflictJam = error.message.slice('SLOT_CONFLICT:'.length);
        return NextResponse.json(
          { error: `Jam ${conflictJam} WIB sudah di-book oleh pelanggan lain untuk kapster ini. Silakan pilih jam lain.` },
          { status: 409 }
        );
      }
    }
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
    const bookingId = parsePositiveIntId(id);
    if (!bookingId) {
      return NextResponse.json({ error: 'ID reservasi tidak valid' }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!existing || existing.customerId !== session.id) {
      return NextResponse.json({ error: 'Data reservasi tidak ditemukan' }, { status: 404 });
    }

    if (existing.status !== 'Dibatalkan' && existing.status !== 'Selesai') {
      return NextResponse.json(
        { error: 'Batalkan reservasi terlebih dahulu sebelum menghapus dari riwayat' },
        { status: 400 }
      );
    }

    await prisma.booking.delete({ where: { id: bookingId } });
    return NextResponse.json({ message: 'Riwayat reservasi berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus reservasi' }, { status: 500 });
  }
}
