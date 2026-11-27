import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface PosItemInput {
  type: 'layanan' | 'produk';
  id: number;
  nama: string;
  harga: number;
  qty: number;
}

export async function GET() {
  try {
    const data = await prisma.transaksi.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Gagal mengambil data transaksi' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let {
      kode_transaksi,
      nama_pelanggan,
      barber_nama,
      rincian_item,
      metode_pembayaran,
      uang_bayar,
      total_bayar,
      items,
    } = body;

    if (!kode_transaksi) {
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      kode_transaksi = `TRX-${dateStr}-${randomNum}`;
    }

    const existing = await prisma.transaksi.findUnique({
      where: { kode_transaksi },
    });
    if (existing) {
      return NextResponse.json(
        { error: 'Kode transaksi sudah terdaftar, silakan generate kode baru' },
        { status: 400 }
      );
    }

    const parsedItems: PosItemInput[] = Array.isArray(items) ? items : [];

    // Calculate total from items if provided, otherwise use total_bayar
    let calculatedTotal = 0;
    if (parsedItems.length > 0) {
      calculatedTotal = parsedItems.reduce(
        (sum, item) => sum + Number(item.harga) * Number(item.qty),
        0
      );
      if (!rincian_item) {
        rincian_item = parsedItems
          .map((item) => `${item.nama} (x${item.qty})`)
          .join(', ');
      }
    } else {
      if (total_bayar === undefined || total_bayar === null) {
        return NextResponse.json({ error: 'Total bayar atau item kasir wajib diisi' }, { status: 400 });
      }
      calculatedTotal = parseInt(String(total_bayar), 10);
    }

    if (isNaN(calculatedTotal) || calculatedTotal < 0) {
      return NextResponse.json({ error: 'Nominal total bayar tidak valid' }, { status: 400 });
    }

    const metode = metode_pembayaran ? String(metode_pembayaran) : 'Tunai';
    const bayarNum =
      uang_bayar !== undefined && uang_bayar !== ''
        ? parseInt(String(uang_bayar), 10)
        : calculatedTotal;

    if (isNaN(bayarNum) || bayarNum < calculatedTotal) {
      return NextResponse.json(
        { error: 'Uang pembayaran kurang dari total tagihan' },
        { status: 400 }
      );
    }

    const kembalianNum = bayarNum - calculatedTotal;

    // Atomic transaction: check & decrement product stock + create Transaksi
    const baru = await prisma.$transaction(async (tx) => {
      for (const item of parsedItems) {
        if (item.type === 'produk') {
          const produk = await tx.produk.findUnique({ where: { id: Number(item.id) } });
          if (!produk) {
            throw new Error(`Produk "${item.nama}" tidak ditemukan`);
          }
          if (produk.stok < Number(item.qty)) {
            throw new Error(
              `Stok produk "${produk.nama_produk}" tidak mencukupi (Sisa: ${produk.stok})`
            );
          }
          await tx.produk.update({
            where: { id: produk.id },
            data: { stok: produk.stok - Number(item.qty) },
          });
        }
      }

      return tx.transaksi.create({
        data: {
          kode_transaksi: String(kode_transaksi).trim(),
          nama_pelanggan: nama_pelanggan ? String(nama_pelanggan).trim() : 'Pelanggan Umum',
          barber_nama: barber_nama ? String(barber_nama).trim() : null,
          rincian_item: rincian_item ? String(rincian_item).trim() : 'Transaksi Kasir',
          metode_pembayaran: metode,
          uang_bayar: bayarNum,
          kembalian: kembalianNum,
          total_bayar: calculatedTotal,
        },
      });
    });

    return NextResponse.json(baru, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Gagal menyimpan transaksi';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
