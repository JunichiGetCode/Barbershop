import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pelangganId = parseInt(id, 10);
    const body = await request.json();
    const { nama, no_hp } = body;

    if (!nama || !no_hp) {
      return NextResponse.json({ error: 'Nama dan nomor HP wajib diisi' }, { status: 400 });
    }

    const updated = await prisma.pelanggan.update({
      where: { id: pelangganId },
      data: {
        nama: String(nama).trim(),
        no_hp: String(no_hp).trim(),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memperbarui data pelanggan' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pelangganId = parseInt(id, 10);

    await prisma.pelanggan.delete({
      where: { id: pelangganId },
    });

    return NextResponse.json({ message: 'Pelanggan berhasil dihapus' });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menghapus data pelanggan' }, { status: 500 });
  }
}
