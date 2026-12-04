import React from 'react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth';
import Link from 'next/link';
import {
  ArrowRight,
  TrendingUp,
  CalendarCheck,
  Wallet,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export default async function DashboardPage() {
  const admin = await getSessionUser();
  if (!admin) {
    redirect('/admin/login');
  }

  const [
    totalPelanggan,
    totalBarber,
    totalLayanan,
    totalProduk,
    produkMenipis,
    totalTransaksi,
    totalBooking,
    bookingMenunggu,
    omzetAgg,
    transaksiTerbaru,
    bookingTerbaru,
  ] = await Promise.all([
    prisma.pelanggan.count(),
    prisma.barber.count(),
    prisma.layanan.count(),
    prisma.produk.count(),
    prisma.produk.count({ where: { stok: { lte: 5 } } }),
    prisma.transaksi.count(),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'Menunggu Konfirmasi' } }),
    prisma.transaksi.aggregate({ _sum: { total_bayar: true } }),
    prisma.transaksi.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.booking.findMany({
      take: 4,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: true,
        layanan: true,
        barber: true,
      },
    }),
  ]);

  const totalPendapatan = omzetAgg._sum.total_bayar || 0;

  const cards = [
    {
      title: 'Jadwal Booking',
      count: totalBooking,
      unit: bookingMenunggu > 0 ? `${bookingMenunggu} Menunggu` : 'Reservasi',
      href: '/admin/booking',
      highlight: bookingMenunggu > 0,
    },
    { title: 'Data Pelanggan', count: totalPelanggan, unit: 'Kontak', href: '/admin/pelanggan' },
    { title: 'Kapster Barber', count: totalBarber, unit: 'Personel', href: '/admin/barber' },
    { title: 'Katalog Layanan', count: totalLayanan, unit: 'Paket', href: '/admin/layanan' },
    {
      title: 'Produk Ritel',
      count: totalProduk,
      unit: produkMenipis > 0 ? `${produkMenipis} Stok Tipis` : 'Item',
      href: '/admin/produk',
      highlight: produkMenipis > 0,
    },
    { title: 'Total Transaksi', count: totalTransaksi, unit: 'Struk', href: '/admin/transaksi' },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-zinc-200/90 gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            Dashboard Utama
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">
            Ringkasan metrik operasional, jadwal booking pelanggan, dan aktivitas kasir.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/booking"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 hover:border-zinc-400 bg-white text-zinc-800 text-sm font-semibold transition-all shadow-xs"
          >
            <CalendarCheck className="w-4 h-4 text-zinc-600" />
            <span>Cek Booking</span>
          </Link>
          <Link
            href="/admin/transaksi"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition-all shadow-xs"
          >
            <TrendingUp className="w-4 h-4 text-zinc-300" />
            <span>Kasir POS</span>
          </Link>
        </div>
      </div>

      {/* Total Revenue Banner */}
      <Link
        href="/admin/laporan"
        className="p-6 sm:p-7 rounded-2xl border border-zinc-200 bg-white hover:border-zinc-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-zinc-950 text-white flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-semibold text-zinc-500">
              Total Pendapatan Kasir Terhimpun
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-zinc-950 mt-0.5 tracking-tight">
              {formatRupiah(totalPendapatan)}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-zinc-700">
          <span>Lihat Laporan Omzet</span>
          <ArrowRight className="w-4 h-4 text-zinc-400" />
        </span>
      </Link>

      {/* Modern Minimalist Stat Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {cards.map((c) => (
          <Link
            key={c.title}
            href={c.href}
            className={`p-5 sm:p-6 rounded-2xl border transition-all group block shadow-xs ${
              c.highlight
                ? 'bg-amber-50/50 border-amber-300 hover:border-amber-400'
                : 'bg-white border-zinc-200 hover:border-zinc-300'
            }`}
          >
            <p className="text-xs sm:text-sm text-zinc-500 font-semibold truncate">{c.title}</p>
            <div className="mt-3 flex items-baseline justify-between gap-2 flex-wrap">
              <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
                {c.count}
              </span>
              <span
                className={`text-xs sm:text-sm font-semibold px-2.5 py-1 rounded-full ${
                  c.highlight
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-zinc-100 text-zinc-600'
                }`}
              >
                {c.unit}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Grid: Recent Bookings & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Bookings (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-zinc-100 flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-950">Reservasi Booking Terbaru</h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">Antrean booking online dari pelanggan</p>
            </div>
            <Link
              href="/admin/booking"
              className="text-xs sm:text-sm font-semibold text-zinc-700 hover:text-zinc-950 flex items-center gap-1.5"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
            </Link>
          </div>

          <div className="divide-y divide-zinc-100 text-sm">
            {bookingTerbaru.length === 0 ? (
              <div className="py-12 text-center text-zinc-400 text-sm">
                Belum ada antrean booking masuk.
              </div>
            ) : (
              bookingTerbaru.map((b) => (
                <div key={b.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/60 transition-colors">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-zinc-950 text-base">{b.customer.nama}</span>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full border font-bold whitespace-nowrap ${
                          b.status === 'Dikonfirmasi'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                            : b.status === 'Selesai'
                            ? 'bg-zinc-100 text-zinc-800 border-zinc-300'
                            : 'bg-amber-50 text-amber-800 border-amber-300'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm text-zinc-500 mt-1 font-medium truncate">
                      {b.layanan.nama} &bull; Kapster: <strong className="text-zinc-800">{b.barber.nama}</strong>
                    </div>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <span className="font-mono text-zinc-950 font-bold block text-sm">
                      {b.tanggal}
                    </span>
                    <span className="font-mono text-xs text-zinc-500 block mt-0.5 font-semibold">
                      {b.jam} WIB
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Transactions (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-zinc-100 flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-950">Transaksi Kasir Terakhir</h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">Riwayat penjualan kasir barbershop terkini</p>
            </div>
            <Link
              href="/admin/transaksi"
              className="text-xs sm:text-sm font-semibold text-zinc-700 hover:text-zinc-950 flex items-center gap-1.5"
            >
              <span>Semua Transaksi</span>
              <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
            </Link>
          </div>

          <div className="divide-y divide-zinc-100 text-sm">
            {transaksiTerbaru.length === 0 ? (
              <div className="py-12 text-center text-zinc-400 text-sm">
                Belum ada transaksi kasir yang tercatat.
              </div>
            ) : (
              transaksiTerbaru.map((t) => (
                <div key={t.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/60 transition-colors">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-zinc-950 text-sm">
                        {t.kode_transaksi}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 font-semibold">
                        {t.metode_pembayaran}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-600 block mt-0.5 truncate">
                      {t.nama_pelanggan} &bull; {t.rincian_item}
                    </span>
                    <span className="text-xs text-zinc-400 block mt-0.5">
                      {formatDate(t.createdAt)}
                    </span>
                  </div>
                  <div className="sm:text-right font-extrabold text-zinc-950 font-mono text-base sm:text-lg shrink-0">
                    {formatRupiah(t.total_bayar)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
