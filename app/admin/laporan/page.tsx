'use client';

import React, { useState, useEffect } from 'react';
import { Printer, Loader2, RotateCcw } from 'lucide-react';

interface Transaksi {
  id: number;
  kode_transaksi: string;
  nama_pelanggan: string;
  barber_nama: string | null;
  rincian_item: string;
  metode_pembayaran: string;
  total_bayar: number;
  createdAt: string;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export default function LaporanPage() {
  const [transaksi, setTransaksi] = useState<Transaksi[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchLaporan = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/laporan');
      const data = await res.json();
      if (data.transaksi) {
        setTransaksi(data.transaksi);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLaporan();
  }, []);

  const filteredTransaksi = transaksi.filter((t) => {
    const itemDate = new Date(t.createdAt).toISOString().slice(0, 10);
    if (startDate && itemDate < startDate) return false;
    if (endDate && itemDate > endDate) return false;
    return true;
  });

  const totalPendapatan = filteredTransaksi.reduce((sum, item) => sum + item.total_bayar, 0);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-zinc-200/90 gap-4 no-print">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            Laporan Keuangan Kasir
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">
            Rekapitulasi total omzet dan riwayat pembayaran pelanggan siap cetak.
          </p>
        </div>
        <div>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white rounded-xl text-sm font-bold transition-all btn-print shadow-xs"
          >
            <Printer className="w-4 h-4 text-zinc-300" />
            <span>Cetak / Ekspor PDF</span>
          </button>
        </div>
      </div>

      {/* Date Filter Bar */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-5 flex flex-col sm:flex-row sm:items-end gap-4 text-sm no-print shadow-xs">
        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">Dari Tanggal</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3.5 py-2 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:border-zinc-950"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-zinc-600 mb-1">Sampai Tanggal</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3.5 py-2 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:border-zinc-950"
          />
        </div>
        {(startDate || endDate) && (
          <button
            type="button"
            onClick={() => {
              setStartDate('');
              setEndDate('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-semibold text-xs sm:text-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filter</span>
          </button>
        )}
      </div>

      {/* Printable Invoice Header */}
      <div className="hidden print:block mb-8 text-center border-b border-zinc-900 pb-4">
        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-950">
          GENTLEMEN BARBERSHOP
        </h2>
        <p className="text-sm text-zinc-600 mt-1">
          Laporan Rekapitulasi Transaksi Penjualan &amp; Kasir POS
        </p>
        <p className="text-xs text-zinc-400 mt-1 font-mono">
          Tanggal Cetak: {new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}
        </p>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-7 shadow-xs">
          <span className="text-sm text-zinc-500 font-semibold block">
            Total Pendapatan Terhimpun
          </span>
          <p className="text-3xl sm:text-4xl font-extrabold font-mono text-zinc-950 mt-2 tracking-tight">
            {formatRupiah(totalPendapatan)}
          </p>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">
            Akumulasi transaksi kasir pada periode yang dipilih.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-7 shadow-xs">
          <span className="text-sm text-zinc-500 font-semibold block">
            Jumlah Transaksi Selesai
          </span>
          <p className="text-3xl sm:text-4xl font-extrabold font-mono text-zinc-950 mt-2 tracking-tight">
            {filteredTransaksi.length}{' '}
            <span className="text-lg font-normal text-zinc-400">Struk</span>
          </p>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">
            Total struk pembayaran yang tercatat dalam sistem.
          </p>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between text-sm">
          <span className="font-bold text-zinc-950 text-base">Daftar Arsip Transaksi Kasir</span>
          <span className="text-zinc-500 font-medium">Total: {filteredTransaksi.length} Struk</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[740px]">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-zinc-600 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-5 w-14">No</th>
                <th className="py-4 px-5">Kode &amp; Waktu</th>
                <th className="py-4 px-5">Pelanggan</th>
                <th className="py-4 px-5">Rincian Item</th>
                <th className="py-4 px-5">Metode</th>
                <th className="py-4 px-5 text-right whitespace-nowrap">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-950 mx-auto mb-2" />
                    Memuat data laporan...
                  </td>
                </tr>
              ) : filteredTransaksi.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-zinc-400">
                    Belum ada riwayat transaksi pada rentang tanggal ini.
                  </td>
                </tr>
              ) : (
                filteredTransaksi.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="py-4 px-5 text-zinc-400 font-mono">{idx + 1}</td>
                    <td className="py-4 px-5">
                      <div className="font-mono font-bold text-zinc-950">{t.kode_transaksi}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">{formatDate(t.createdAt)}</div>
                    </td>
                    <td className="py-4 px-5 font-semibold text-zinc-900">
                      {t.nama_pelanggan || 'Pelanggan Umum'}
                    </td>
                    <td className="py-4 px-5 text-zinc-600 max-w-xs break-words">
                      {t.rincian_item || '-'}
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold">
                        {t.metode_pembayaran || 'Tunai'}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right font-mono font-extrabold text-zinc-950 whitespace-nowrap">
                      {formatRupiah(t.total_bayar)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
