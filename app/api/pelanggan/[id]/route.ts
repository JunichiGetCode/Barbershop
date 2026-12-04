import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { isValidPhone, parsePositiveIntId } from '@/lib/security';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const pelangganId = parsePositiveIntId(id);
    if (!pelangganId) {
      return NextResponse.json({ error: 'ID pelanggan tidak valid' }, { status: 400 });
    }

    const existing = await prisma.pelanggan.findUnique({ where: { id: pelangganId }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Pelanggan tidak ditemukan' }, { status: 404 });
    }

    const body = await request.json();
    const nama = typeof body.nama === 'string' ? body.nama.trim() : '';
    const no_hp = typeof body.no_hp === 'string' ? body.no_hp.trim() : '';

    if (!nama || !no_hp) {
      return NextResponse.json({ error: 'Nama dan nomor HP wajib diisi' }, { status: 400 });
    }
    if (!isValidPhone(no_hp)) {
      return NextResponse.json({ error: 'Nomor HP harus terdiri dari 9–15 digit angka' }, { status: 400 });
    }

    const updated = await prisma.pelanggan.update({
      where: { id: pelangganId },
      data: { nama: nama.slice(0, 100), no_hp },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui data pelanggan' }, { status: 500 });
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
    const pelangganId = parsePositiveIntId(id);
    if (!pelangganId) {
      return NextResponse.json({ error: 'ID pelanggan tidak valid' }, { status: 400 });
    }

    const existing = await prisma.pelanggan.findUnique({ where: { id: pelangganId }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Pelanggan tidak ditemukan' }, { status: 404 });
    }

    await prisma.pelanggan.delete({ where: { id: pelangganId } });
    return NextResponse.json({ message: 'Pelanggan berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus data pelanggan' }, { status: 500 });
  }
}
