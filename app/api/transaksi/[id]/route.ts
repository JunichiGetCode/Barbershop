import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menghapus data transaksi' }, { status: 500 });
  }
}
