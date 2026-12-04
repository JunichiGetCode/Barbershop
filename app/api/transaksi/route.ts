import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import { ALLOWED_PAYMENT_METHODS, parsePositiveIntId } from '@/lib/security';

interface PosItemInput {
  type: 'layanan' | 'produk';
  id: number;
  qty: number;
}

export async function GET() {
  const admin = await getSessionUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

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
  const admin = await getSessionUser();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    let kode_transaksi =
      typeof body.kode_transaksi === 'string' ? body.kode_transaksi.trim() : '';
    const nama_pelanggan =
      typeof body.nama_pelanggan === 'string' && body.nama_pelanggan.trim()
        ? body.nama_pelanggan.trim().slice(0, 100)
        : 'Pelanggan Umum';
    const barber_nama =
      typeof body.barber_nama === 'string' && body.barber_nama.trim()
        ? body.barber_nama.trim().slice(0, 100)
        : null;
    const metode_pembayaran =
      typeof body.metode_pembayaran === 'string' ? body.metode_pembayaran.trim() : 'Tunai';

    if (!(ALLOWED_PAYMENT_METHODS as readonly string[]).includes(metode_pembayaran)) {
      return NextResponse.json(
        { error: `Metode pembayaran tidak valid. Pilih: ${ALLOWED_PAYMENT_METHODS.join(', ')}` },
        { status: 400 }
      );
    }

    if (!kode_transaksi) {
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      kode_transaksi = `TRX-${dateStr}-${randomNum}`;
    }

    const parsedItems: PosItemInput[] = Array.isArray(body.items) ? body.items : [];

    // Validasi & kalkulasi harga asli langsung dari database dalam 1 atomic transaction
    const baru = await prisma.$transaction(async (tx) => {
      const existing = await tx.transaksi.findUnique({
        where: { kode_transaksi },
        select: { id: true },
      });
      if (existing) {
        throw new Error('DUPLICATE_CODE');
      }

      let calculatedTotal = 0;
      const receiptLines: string[] = [];

      if (parsedItems.length > 0) {
        // Gabungkan item duplikat (type + id) agar pengecekan stok akurat
        const merged = new Map<string, PosItemInput>();
        for (const rawItem of parsedItems) {
          if (rawItem.type !== 'layanan' && rawItem.type !== 'produk') {
            throw new Error('INVALID_ITEM_TYPE');
          }
          const itemId = parsePositiveIntId(rawItem.id);
          const qty = Number(rawItem.qty);
          if (!itemId || !Number.isInteger(qty) || qty <= 0 || qty > 100) {
            throw new Error('INVALID_QTY');
          }
          const key = `${rawItem.type}:${itemId}`;
          const prev = merged.get(key);
          if (prev) {
            prev.qty += qty;
          } else {
            merged.set(key, { type: rawItem.type, id: itemId, qty });
          }
        }

        for (const item of merged.values()) {
          if (item.type === 'layanan') {
            const layanan = await tx.layanan.findUnique({ where: { id: item.id } });
            if (!layanan) {
              throw new Error('ITEM_NOT_FOUND');
            }
            calculatedTotal += layanan.harga * item.qty;
            receiptLines.push(`${layanan.nama} (x${item.qty})`);
          } else {
            const produk = await tx.produk.findUnique({ where: { id: item.id } });
            if (!produk) {
              throw new Error('ITEM_NOT_FOUND');
            }
            // Atomic conditional stock decrement — aman terhadap race condition multi-VM
            const updated = await tx.produk.updateMany({
              where: { id: produk.id, stok: { gte: item.qty } },
              data: { stok: { decrement: item.qty } },
            });
            if (updated.count === 0) {
              throw new Error(`INSUFFICIENT_STOCK:${produk.nama_produk}:${produk.stok}`);
            }
            calculatedTotal += produk.harga * item.qty;
            receiptLines.push(`${produk.nama_produk} (x${item.qty})`);
          }
        }
      } else {
        const manualTotal = parseInt(String(body.total_bayar), 10);
        if (isNaN(manualTotal) || manualTotal <= 0) {
          throw new Error('INVALID_TOTAL');
        }
        calculatedTotal = manualTotal;
      }

      const finalRincian =
        receiptLines.length > 0
          ? receiptLines.join(', ')
          : typeof body.rincian_item === 'string' && body.rincian_item.trim()
          ? body.rincian_item.trim().slice(0, 500)
          : 'Transaksi Kasir';

      const bayarNum =
        metode_pembayaran === 'Tunai' && body.uang_bayar !== undefined && body.uang_bayar !== ''
          ? parseInt(String(body.uang_bayar), 10)
          : calculatedTotal;

      if (isNaN(bayarNum) || bayarNum < calculatedTotal) {
        throw new Error('INSUFFICIENT_PAYMENT');
      }

      return tx.transaksi.create({
        data: {
          kode_transaksi,
          nama_pelanggan,
          barber_nama,
          rincian_item: finalRincian,
          metode_pembayaran,
          uang_bayar: bayarNum,
          kembalian: bayarNum - calculatedTotal,
          total_bayar: calculatedTotal,
        },
      });
    });

    return NextResponse.json(baru, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'DUPLICATE_CODE') {
        return NextResponse.json(
          { error: 'Kode transaksi sudah terdaftar, silakan generate kode baru' },
          { status: 409 }
        );
      }
      if (error.message === 'INVALID_ITEM_TYPE' || error.message === 'INVALID_QTY') {
        return NextResponse.json(
          { error: 'Data item atau jumlah pesanan tidak valid' },
          { status: 400 }
        );
      }
      if (error.message === 'ITEM_NOT_FOUND') {
        return NextResponse.json(
          { error: 'Salah satu layanan atau produk tidak ditemukan di database' },
          { status: 404 }
        );
      }
      if (error.message.startsWith('INSUFFICIENT_STOCK:')) {
        const [, namaProduk, sisa] = error.message.split(':');
        return NextResponse.json(
          { error: `Stok produk "${namaProduk}" tidak mencukupi (Sisa: ${sisa})` },
          { status: 409 }
        );
      }
      if (error.message === 'INVALID_TOTAL') {
        return NextResponse.json(
          { error: 'Pilih minimal 1 item kasir atau isi nominal total yang valid' },
          { status: 400 }
        );
      }
      if (error.message === 'INSUFFICIENT_PAYMENT') {
        return NextResponse.json(
          { error: 'Uang pembayaran kurang dari total tagihan' },
          { status: 400 }
        );
      }
    }
    console.error('Create transaksi error:', error);
    return NextResponse.json({ error: 'Gagal menyimpan transaksi' }, { status: 500 });
  }
}
