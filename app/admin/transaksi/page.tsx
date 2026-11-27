'use client';

import React, { useState, useEffect } from 'react';
import {
  Receipt,
  Plus,
  Trash2,
  Search,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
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

function generateTrxCode() {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `TRX-${dateStr}-${randomNum}`;
}

export default function TransaksiPage() {
  const [data, setData] = useState<Transaksi[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add form state
  const [kodeTransaksi, setKodeTransaksi] = useState('');
  const [totalBayar, setTotalBayar] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Feedback notifications
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/transaksi');
      const json = await res.json();
      if (Array.isArray(json)) {
        setData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    setKodeTransaksi(generateTrxCode());
  }, []);

  const showAlert = (type: 'success' | 'error', message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kodeTransaksi.trim() || !totalBayar) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/transaksi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode_transaksi: kodeTransaksi,
          total_bayar: totalBayar,
        }),
      });
      const result = await res.json();

      if (res.ok) {
        setTotalBayar('');
        setKodeTransaksi(generateTrxCode());
        showAlert('success', 'Transaksi kasir berhasil disimpan');
        fetchData();
      } else {
        showAlert('error', result.error || 'Gagal menyimpan transaksi');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus riwayat transaksi ini?')) return;

    try {
      const res = await fetch(`/api/transaksi/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showAlert('success', 'Data transaksi berhasil dihapus');
        fetchData();
      } else {
        showAlert('error', 'Gagal menghapus transaksi');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    }
  };

  const filteredData = data.filter((item) =>
    item.kode_transaksi.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-zinc-200/90 gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            Transaksi Kasir
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">
            Input pembayaran pangkas rambut &amp; pembelian produk secara real-time.
          </p>
        </div>
      </div>

      {/* Alert Notification */}
      {alert && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-3 font-medium ${
            alert.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-red-50 text-red-800 border-red-300'
          }`}
        >
          {alert.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          )}
          <span>{alert.message}</span>
        </div>
      )}

      {/* Cashier Terminal Form */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-7 shadow-xs">
        <h2 className="text-sm font-bold text-zinc-950 uppercase tracking-wider mb-4">
          Catat Transaksi Baru
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-12 gap-4 text-sm">
          <div className="sm:col-span-5 relative">
            <div className="relative">
              <input
                type="text"
                required
                value={kodeTransaksi}
                onChange={(e) => setKodeTransaksi(e.target.value)}
                placeholder="Kode Transaksi"
                className="w-full pr-12 pl-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 font-mono text-sm font-bold focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all"
              />
              <button
                type="button"
                onClick={() => setKodeTransaksi(generateTrxCode())}
                title="Generate Ulang Kode"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-950 p-1"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="sm:col-span-5">
            <input
              type="number"
              required
              min="0"
              value={totalBayar}
              onChange={(e) => setTotalBayar(e.target.value)}
              placeholder="Total Pembayaran (Rp)"
              className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 font-mono text-sm font-bold focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-full py-3 px-5 bg-zinc-950 hover:bg-zinc-800 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 min-h-[46px] shadow-xs"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span>Simpan</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* List Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
          <span className="text-zinc-600 font-medium">
            Total: <strong className="text-zinc-950 font-bold">{filteredData.length} Transaksi</strong>
          </span>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode transaksi..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[650px]">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-zinc-600 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-6 w-16">No</th>
                <th className="py-4 px-6 min-w-[200px]">Kode Transaksi</th>
                <th className="py-4 px-6 min-w-[180px]">Waktu Transaksi</th>
                <th className="py-4 px-6 text-right min-w-[150px]">Total Bayar</th>
                <th className="py-4 px-6 text-right w-28 whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-950 mx-auto mb-2" />
                    Memuat data transaksi...
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center text-zinc-400">
                    Tidak ada transaksi yang cocok.
                  </td>
                </tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="py-4 px-6 text-zinc-400 font-mono">{idx + 1}</td>
                    <td className="py-4 px-6 font-mono font-bold text-zinc-950 text-base">
                      {item.kode_transaksi}
                    </td>
                    <td className="py-4 px-6 text-zinc-600">{formatDate(item.createdAt)}</td>
                    <td className="py-4 px-6 text-right font-extrabold text-zinc-950 font-mono text-base">
                      {formatRupiah(item.total_bayar)}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors text-xs font-bold"
                      >
                        Hapus
                      </button>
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
