import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';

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
    const bookingId = parseInt(id, 10);
    const body = await request.json();
    const { status, tanggal, jam, layananId, barberId, catatan, recordToPos } = body;

    const validStatuses = ['Menunggu Konfirmasi', 'Dikonfirmasi', 'Selesai', 'Dibatalkan'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Status tidak valid. Pilihan: ${validStatuses.join(', ')}` },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (status) updateData.status = status;
    if (tanggal) updateData.tanggal = String(tanggal);
    if (jam) updateData.jam = String(jam);
    if (layananId) updateData.layananId = Number(layananId);
    if (barberId) updateData.barberId = Number(barberId);
    if (catatan !== undefined) updateData.catatan = catatan ? String(catatan).trim() : null;

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
      include: {
        customer: true,
        layanan: true,
        barber: true,
      },
    });

    // Optional: automatically create a POS receipt when admin finishes a booking & chooses recordToPos
    if (recordToPos && updated.status === 'Selesai') {
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const rand = Math.floor(1000 + Math.random() * 9000);
      await prisma.transaksi.create({
        data: {
          kode_transaksi: `TRX-${dateStr}-${rand}`,
          nama_pelanggan: updated.customer.nama,
          barber_nama: updated.barber.nama,
          rincian_item: `${updated.layanan.nama} (Booking ${updated.kode_booking})`,
          metode_pembayaran: 'Tunai',
          uang_bayar: updated.layanan.harga,
          kembalian: 0,
          total_bayar: updated.layanan.harga,
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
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
    const bookingId = parseInt(id, 10);

    await prisma.booking.delete({
      where: { id: bookingId },
    });

    return NextResponse.json({ message: 'Booking berhasil dihapus' });
  } catch (error) {
    console.error('Delete booking error:', error);
    return NextResponse.json({ error: 'Gagal menghapus data booking' }, { status: 500 });
  }
}
