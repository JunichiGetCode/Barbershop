import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const produkId = parseInt(id, 10);
    const body = await request.json();
    const { nama_produk, harga, stok } = body;

    if (!nama_produk || harga === undefined || stok === undefined) {
      return NextResponse.json({ error: 'Nama produk, harga, dan stok wajib diisi' }, { status: 400 });
    }

    const hargaNum = parseInt(harga, 10);
    const stokNum = parseInt(stok, 10);

    if (isNaN(hargaNum) || hargaNum < 0 || isNaN(stokNum) || stokNum < 0) {
      return NextResponse.json({ error: 'Harga dan stok harus berupa angka valid (>= 0)' }, { status: 400 });
    }

    const updated = await prisma.produk.update({
      where: { id: produkId },
      data: {
        nama_produk: String(nama_produk).trim(),
        harga: hargaNum,
        stok: stokNum,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal memperbarui data produk' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const produkId = parseInt(id, 10);

    await prisma.produk.delete({
      where: { id: produkId },
    });

    return NextResponse.json({ message: 'Produk berhasil dihapus' });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menghapus data produk' }, { status: 500 });
  }
}
