import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const layananId = parseInt(id, 10);
    const body = await request.json();
    const { nama, harga } = body;

    if (!nama || harga === undefined || harga === null) {
      return NextResponse.json({ error: 'Nama dan harga wajib diisi' }, { status: 400 });
    }

    const hargaNum = parseInt(harga, 10);
    if (isNaN(hargaNum) || hargaNum < 0) {
      return NextResponse.json({ error: 'Harga harus berupa angka valid' }, { status: 400 });
    }

    const updated = await prisma.layanan.update({
      where: { id: layananId },
      data: {
        nama: String(nama).trim(),
        harga: hargaNum,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memperbarui data layanan' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const layananId = parseInt(id, 10);

    await prisma.layanan.delete({
      where: { id: layananId },
    });

    return NextResponse.json({ message: 'Layanan berhasil dihapus' });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menghapus data layanan' }, { status: 500 });
  }
}
