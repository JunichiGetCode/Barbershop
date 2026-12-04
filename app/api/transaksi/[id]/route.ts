import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { ALLOWED_PAYMENT_METHODS, parsePositiveIntId } from '@/lib/security';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const transaksiId = parsePositiveIntId(id);
    if (!transaksiId) {
      return NextResponse.json({ error: 'ID transaksi tidak valid' }, { status: 400 });
    }

    const existing = await prisma.transaksi.findUnique({
      where: { id: transaksiId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Data transaksi tidak ditemukan' }, { status: 404 });
    }

    const body = await request.json();
    const {
      nama_pelanggan,
      barber_nama,
      rincian_item,
      metode_pembayaran,
      uang_bayar,
      total_bayar,
    } = body;

    const totalNum = parseInt(String(total_bayar), 10);
    if (isNaN(totalNum) || totalNum < 0) {
      return NextResponse.json({ error: 'Total bayar harus berupa angka valid' }, { status: 400 });
    }

    const metode =
      typeof metode_pembayaran === 'string' ? metode_pembayaran.trim() : 'Tunai';
    if (!(ALLOWED_PAYMENT_METHODS as readonly string[]).includes(metode)) {
      return NextResponse.json(
        { error: `Metode pembayaran tidak valid. Pilih: ${ALLOWED_PAYMENT_METHODS.join(', ')}` },
        { status: 400 }
      );
    }

    const bayarNum =
      metode === 'Tunai' && uang_bayar !== undefined && uang_bayar !== ''
        ? parseInt(String(uang_bayar), 10)
        : totalNum;

    if (isNaN(bayarNum) || bayarNum < totalNum) {
      return NextResponse.json(
        { error: 'Uang bayar tidak boleh kurang dari total tagihan' },
        { status: 400 }
      );
    }

    const updated = await prisma.transaksi.update({
      where: { id: transaksiId },
      data: {
        nama_pelanggan:
          typeof nama_pelanggan === 'string' && nama_pelanggan.trim()
            ? nama_pelanggan.trim().slice(0, 100)
            : 'Pelanggan Umum',
        barber_nama:
          typeof barber_nama === 'string' && barber_nama.trim()
            ? barber_nama.trim().slice(0, 100)
            : null,
        rincian_item:
          typeof rincian_item === 'string' && rincian_item.trim()
            ? rincian_item.trim().slice(0, 500)
            : '-',
        metode_pembayaran: metode,
        uang_bayar: bayarNum,
        kembalian: bayarNum - totalNum,
        total_bayar: totalNum,
      },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui transaksi' }, { status: 500 });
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
    const transaksiId = parsePositiveIntId(id);
    if (!transaksiId) {
      return NextResponse.json({ error: 'ID transaksi tidak valid' }, { status: 400 });
    }

    const existing = await prisma.transaksi.findUnique({
      where: { id: transaksiId },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Transaksi tidak ditemukan' }, { status: 404 });
    }

    await prisma.transaksi.delete({
      where: { id: transaksiId },
    });

    return NextResponse.json({ message: 'Transaksi berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus data transaksi' }, { status: 500 });
  }
}
