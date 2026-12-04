import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import {
  ACTIVE_BOOKING_STATUSES,
  CLOSING_TIME,
  OPENING_TIME,
  VALID_BOOKING_STATUSES,
  isValidDateStr,
  isValidTimeSlot,
  normalizeTimeInput,
  parsePositiveIntId,
} from '@/lib/security';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const bookingId = parsePositiveIntId(id);
    if (!bookingId) {
      return NextResponse.json({ error: 'ID booking tidak valid' }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Data booking tidak ditemukan' }, { status: 404 });
    }

    const body = await request.json();
    const { status, tanggal, jam, layananId, barberId, catatan, recordToPos } = body;

    if (status && !(VALID_BOOKING_STATUSES as readonly string[]).includes(status)) {
      return NextResponse.json(
        { error: `Status tidak valid. Pilihan: ${VALID_BOOKING_STATUSES.join(', ')}` },
        { status: 400 }
      );
    }

    const nextTanggal = typeof tanggal === 'string' ? tanggal.trim() : existing.tanggal;
    const rawNextJam = typeof jam === 'string' ? jam.trim() : existing.jam;
    const nextJam = normalizeTimeInput(rawNextJam) || '';
    const nextLayananId =
      layananId !== undefined ? parsePositiveIntId(layananId) : existing.layananId;
    const nextBarberId =
      barberId !== undefined ? parsePositiveIntId(barberId) : existing.barberId;
    const nextStatus = status || existing.status;

    if (!nextLayananId || !nextBarberId) {
      return NextResponse.json({ error: 'Layanan atau kapster tidak valid' }, { status: 400 });
    }
    if (!isValidDateStr(nextTanggal)) {
      return NextResponse.json({ error: 'Format tanggal tidak valid' }, { status: 400 });
    }
    if (!isValidTimeSlot(nextJam)) {
      return NextResponse.json(
        {
          error: `Jam tidak valid. Gunakan jam operasional (${OPENING_TIME} - ${CLOSING_TIME} WIB).`,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Cegah jadwal bentrok jika booking tetap/menjadi aktif
      if ((ACTIVE_BOOKING_STATUSES as readonly string[]).includes(nextStatus)) {
        const conflict = await tx.booking.findFirst({
          where: {
            id: { not: bookingId },
            barberId: nextBarberId,
            tanggal: nextTanggal,
            jam: nextJam,
            status: { in: [...ACTIVE_BOOKING_STATUSES] },
          },
          select: { id: true, kode_booking: true },
        });
        if (conflict) {
          throw new Error(`SLOT_CONFLICT:${conflict.kode_booking}`);
        }
      }

      const result = await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: nextStatus,
          tanggal: nextTanggal,
          jam: nextJam,
          layananId: nextLayananId,
          barberId: nextBarberId,
          catatan:
            catatan !== undefined
              ? typeof catatan === 'string' && catatan.trim()
                ? catatan.trim().slice(0, 300)
                : null
              : existing.catatan,
        },
        include: {
          customer: {
            select: { id: true, nama: true, email: true, no_hp: true },
          },
          layanan: true,
          barber: true,
        },
      });

      // Catat otomatis ke POS hanya saat transisi ke Selesai dan belum pernah tercatat sebelumnya
      if (recordToPos && result.status === 'Selesai' && existing.status !== 'Selesai') {
        const bookingTag = `(Booking ${result.kode_booking})`;
        const alreadyRecorded = await tx.transaksi.findFirst({
          where: { rincian_item: { contains: bookingTag } },
          select: { id: true },
        });

        if (!alreadyRecorded) {
          const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
          const rand = Math.floor(1000 + Math.random() * 9000);
          await tx.transaksi.create({
            data: {
              kode_transaksi: `TRX-${dateStr}-${rand}`,
              nama_pelanggan: result.customer.nama,
              barber_nama: result.barber.nama,
              rincian_item: `${result.layanan.nama} ${bookingTag}`,
              metode_pembayaran: 'Tunai',
              uang_bayar: result.layanan.harga,
              kembalian: 0,
              total_bayar: result.layanan.harga,
            },
          });
        }
      }

      return result;
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('SLOT_CONFLICT:')) {
      const code = error.message.split(':')[1];
      return NextResponse.json(
        { error: `Slot tersebut sudah digunakan oleh booking ${code}` },
        { status: 409 }
      );
    }
    console.error('Update booking error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui data booking' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const bookingId = parsePositiveIntId(id);
    if (!bookingId) {
      return NextResponse.json({ error: 'ID booking tidak valid' }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Booking tidak ditemukan' }, { status: 404 });
    }

    await prisma.booking.delete({
      where: { id: bookingId },
    });

    return NextResponse.json({ message: 'Booking berhasil dihapus' });
  } catch (error) {
    console.error('Delete booking error:', error);
    return NextResponse.json({ error: 'Gagal menghapus data booking' }, { status: 500 });
  }
}
