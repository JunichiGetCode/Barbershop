import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { parsePositiveIntId } from '@/lib/security';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const produkId = parsePositiveIntId(id);
    if (!produkId) {
      return NextResponse.json({ error: 'ID produk tidak valid' }, { status: 400 });
    }

    const existing = await prisma.produk.findUnique({ where: { id: produkId }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    const body = await request.json();
    const nama_produk = typeof body.nama_produk === 'string' ? body.nama_produk.trim() : '';
    const { harga, stok } = body;

    if (!nama_produk || harga === undefined || stok === undefined) {
      return NextResponse.json({ error: 'Nama produk, harga, dan stok wajib diisi' }, { status: 400 });
    }

    const hargaNum = parseInt(String(harga), 10);
    const stokNum = parseInt(String(stok), 10);

    if (isNaN(hargaNum) || hargaNum < 0 || isNaN(stokNum) || stokNum < 0) {
      return NextResponse.json({ error: 'Harga dan stok harus berupa angka valid (>= 0)' }, { status: 400 });
    }

    const updated = await prisma.produk.update({
      where: { id: produkId },
      data: {
        nama_produk: nama_produk.slice(0, 120),
        harga: hargaNum,
        stok: stokNum,
      },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui data produk' }, { status: 500 });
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
    const produkId = parsePositiveIntId(id);
    if (!produkId) {
      return NextResponse.json({ error: 'ID produk tidak valid' }, { status: 400 });
    }

    const existing = await prisma.produk.findUnique({ where: { id: produkId }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    await prisma.produk.delete({ where: { id: produkId } });
    return NextResponse.json({ message: 'Produk berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus data produk' }, { status: 500 });
  }
}
