'use client';

import React, { useState, useEffect } from 'react';
import {
  Printer,
  Loader2,
} from 'lucide-react';

interface Transaksi {
  id: number;
  kode_transaksi: string;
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
  const [totalPendapatan, setTotalPendapatan] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchLaporan = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/laporan');
      const data = await res.json();
      if (data.transaksi) {
        setTransaksi(data.transaksi);
        setTotalPendapatan(data.totalPendapatan);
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

  const handlePrint = () => {
    window.print();
  };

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
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white rounded-xl text-sm font-bold transition-all btn-print shadow-xs"
          >
            <Printer className="w-4 h-4 text-zinc-300" />
            <span>Cetak / Ekspor PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Invoice Header */}
      <div className="hidden print:block mb-8 text-center border-b border-zinc-900 pb-4">
        <h2 className="text-2xl font-extrabold tracking-tight text-zinc-950">
          BARBERSHOP MANAGEMENT SYSTEM
        </h2>
        <p className="text-sm text-zinc-600 mt-1">
          Rekapitulasi Transaksi Penjualan &amp; Pembayaran Kasir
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
            Akumulasi dari seluruh transaksi kasir yang tercatat dalam sistem.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-7 shadow-xs">
          <span className="text-sm text-zinc-500 font-semibold block">
            Jumlah Transaksi Selesai
          </span>
          <p className="text-3xl sm:text-4xl font-extrabold font-mono text-zinc-950 mt-2 tracking-tight">
            {transaksi.length} <span className="text-lg font-normal text-zinc-400">Struk</span>
          </p>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">
            Total struk pembayaran yang tersimpan dalam sistem.
          </p>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between text-sm">
          <span className="font-bold text-zinc-950 text-base">
            Daftar Arsip Transaksi Kasir
          </span>
          <span className="text-zinc-500 font-medium">
            Total: {transaksi.length} Struk
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[600px]">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-zinc-600 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-6 w-16">No</th>
                <th className="py-4 px-6 min-w-[200px]">Kode Transaksi</th>
                <th className="py-4 px-6 min-w-[180px]">Waktu Selesai</th>
                <th className="py-4 px-6 text-right min-w-[140px] whitespace-nowrap">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-14 text-center text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-950 mx-auto mb-2" />
                    Memuat data laporan...
                  </td>
                </tr>
              ) : transaksi.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-14 text-center text-zinc-400">
                    Belum ada riwayat transaksi yang tercatat.
                  </td>
                </tr>
              ) : (
                transaksi.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="py-4 px-6 text-zinc-400 font-mono">{idx + 1}</td>
                    <td className="py-4 px-6 font-mono font-bold text-zinc-950 text-base">
                      {t.kode_transaksi}
                    </td>
                    <td className="py-4 px-6 text-zinc-600">
                      {formatDate(t.createdAt)}
                    </td>
                    <td className="py-4 px-6 text-right font-mono font-extrabold text-zinc-950 text-base">
                      {formatRupiah(t.total_bayar)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {transaksi.length > 0 && (
              <tfoot>
                <tr className="bg-zinc-50 font-bold border-t border-zinc-200 text-sm">
                  <td colSpan={3} className="py-4 px-6 text-zinc-900 text-right uppercase tracking-wider">
                    Total Keseluruhan:
                  </td>
                  <td className="py-4 px-6 text-right font-mono font-extrabold text-zinc-950 text-base">
                    {formatRupiah(totalPendapatan)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
