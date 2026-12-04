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
    const layananId = parsePositiveIntId(id);
    if (!layananId) {
      return NextResponse.json({ error: 'ID layanan tidak valid' }, { status: 400 });
    }

    const existing = await prisma.layanan.findUnique({ where: { id: layananId }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Layanan tidak ditemukan' }, { status: 404 });
    }

    const body = await request.json();
    const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
    const { harga } = body;

    if (!nama || harga === undefined || harga === null) {
      return NextResponse.json({ error: 'Nama dan harga wajib diisi' }, { status: 400 });
    }

    const hargaNum = parseInt(String(harga), 10);
    if (isNaN(hargaNum) || hargaNum < 0) {
      return NextResponse.json({ error: 'Harga harus berupa angka valid (>= 0)' }, { status: 400 });
    }

    const updated = await prisma.layanan.update({
      where: { id: layananId },
      data: { nama: nama.slice(0, 120), harga: hargaNum },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui data layanan' }, { status: 500 });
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
    const layananId = parsePositiveIntId(id);
    if (!layananId) {
      return NextResponse.json({ error: 'ID layanan tidak valid' }, { status: 400 });
    }

    const activeCount = await prisma.booking.count({
      where: { layananId, status: { in: [...ACTIVE_BOOKING_STATUSES] } },
    });
    if (activeCount > 0) {
      return NextResponse.json(
        {
          error: `Layanan masih digunakan pada ${activeCount} jadwal booking aktif. Selesaikan atau ubah booking tersebut terlebih dahulu.`,
        },
        { status: 409 }
      );
    }

    const existing = await prisma.layanan.findUnique({ where: { id: layananId }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Layanan tidak ditemukan' }, { status: 404 });
    }

    await prisma.layanan.delete({ where: { id: layananId } });
    return NextResponse.json({ message: 'Layanan berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus data layanan' }, { status: 500 });
  }
}
