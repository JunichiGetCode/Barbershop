import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { ACTIVE_BOOKING_STATUSES, parsePositiveIntId } from '@/lib/security';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const barberId = parsePositiveIntId(id);
    if (!barberId) {
      return NextResponse.json({ error: 'ID barber tidak valid' }, { status: 400 });
    }

    const existing = await prisma.barber.findUnique({ where: { id: barberId }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Kapster tidak ditemukan' }, { status: 404 });
    }

    const body = await request.json();
    const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
    const pengalaman = typeof body.pengalaman === 'string' ? body.pengalaman.trim() : '';

    if (!nama || !pengalaman) {
      return NextResponse.json({ error: 'Nama dan pengalaman wajib diisi' }, { status: 400 });
    }

    const updated = await prisma.barber.update({
      where: { id: barberId },
      data: { nama: nama.slice(0, 100), pengalaman: pengalaman.slice(0, 100) },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui data barber' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const barberId = parsePositiveIntId(id);
    if (!barberId) {
      return NextResponse.json({ error: 'ID barber tidak valid' }, { status: 400 });
    }

    const activeCount = await prisma.booking.count({
      where: { barberId, status: { in: [...ACTIVE_BOOKING_STATUSES] } },
    });
    if (activeCount > 0) {
      return NextResponse.json(
        {
          error: `Kapster masih memiliki ${activeCount} jadwal booking aktif. Selesaikan atau pindahkan booking terlebih dahulu.`,
        },
        { status: 409 }
      );
    }

    const existing = await prisma.barber.findUnique({ where: { id: barberId }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Kapster tidak ditemukan' }, { status: 404 });
    }

    await prisma.barber.delete({ where: { id: barberId } });
    return NextResponse.json({ message: 'Barber berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus data barber' }, { status: 500 });
  }
}
