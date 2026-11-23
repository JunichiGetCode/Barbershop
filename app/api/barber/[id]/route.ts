import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const barberId = parseInt(id, 10);
    const body = await request.json();
    const { nama, pengalaman } = body;

    if (!nama || !pengalaman) {
      return NextResponse.json({ error: 'Nama dan pengalaman wajib diisi' }, { status: 400 });
    }

    const updated = await prisma.barber.update({
      where: { id: barberId },
      data: {
        nama: String(nama).trim(),
        pengalaman: String(pengalaman).trim(),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memperbarui data barber' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const barberId = parseInt(id, 10);

    await prisma.barber.delete({
      where: { id: barberId },
    });

    return NextResponse.json({ message: 'Barber berhasil dihapus' });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menghapus data barber' }, { status: 500 });
  }
}
