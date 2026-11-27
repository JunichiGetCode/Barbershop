import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const transaksiId = parseInt(id, 10);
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

    const bayarNum =
      uang_bayar !== undefined && uang_bayar !== ''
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
        nama_pelanggan: nama_pelanggan ? String(nama_pelanggan).trim() : 'Pelanggan Umum',
        barber_nama: barber_nama ? String(barber_nama).trim() : null,
        rincian_item: rincian_item ? String(rincian_item).trim() : '-',
        metode_pembayaran: metode_pembayaran ? String(metode_pembayaran).trim() : 'Tunai',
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
  try {
    const { id } = await params;
    const transaksiId = parseInt(id, 10);

    await prisma.transaksi.delete({
      where: { id: transaksiId },
    });

    return NextResponse.json({ message: 'Transaksi berhasil dihapus' });
  } catch {
    return NextResponse.json({ error: 'Gagal menghapus data transaksi' }, { status: 500 });
  }
}
