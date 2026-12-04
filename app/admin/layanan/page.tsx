'use client';

import React, { useState, useEffect } from 'react';
import {
  List,
  Plus,
  Pencil,
  Trash2,
  Search,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';

interface Layanan {
  id: number;
  nama: string;
  harga: number;
  createdAt: string;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function LayananPage() {
  const [data, setData] = useState<Layanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add form state
  const [nama, setNama] = useState('');
  const [harga, setHarga] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edit modal state
  const [editItem, setEditItem] = useState<Layanan | null>(null);
  const [editNama, setEditNama] = useState('');
  const [editHarga, setEditHarga] = useState('');
  const [updating, setUpdating] = useState(false);

  // Feedback notifications
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/layanan');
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
  }, []);

  const showAlert = (type: 'success' | 'error', message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !harga) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/layanan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama, harga }),
      });
      const result = await res.json();

      if (res.ok) {
        setNama('');
        setHarga('');
        showAlert('success', 'Layanan berhasil ditambahkan');
        fetchData();
      } else {
        showAlert('error', result.error || 'Gagal menambahkan layanan');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (item: Layanan) => {
    setEditItem(item);
    setEditNama(item.nama);
    setEditHarga(item.harga.toString());
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;

    try {
      setUpdating(true);
      const res = await fetch(`/api/layanan/${editItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama: editNama, harga: editHarga }),
      });
      const result = await res.json();

      if (res.ok) {
        setEditItem(null);
        showAlert('success', 'Data layanan berhasil diperbarui');
        fetchData();
      } else {
        showAlert('error', result.error || 'Gagal memperbarui layanan');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus data layanan ini?')) return;

    try {
      const res = await fetch(`/api/layanan/${id}`, { method: 'DELETE' });
      const result = await res.json().catch(() => ({}));
      if (res.ok) {
        showAlert('success', 'Layanan berhasil dihapus');
        fetchData();
      } else {
        showAlert('error', result.error || 'Gagal menghapus data layanan');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    }
  };

  const filteredData = data.filter((item) =>
    item.nama.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-zinc-200/90 gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            Katalog Layanan &amp; Tarif
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">
            Daftar paket potong rambut, styling, dan perawatan rambut.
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

      {/* Form Tambah Baru Card */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-7 shadow-xs">
        <h2 className="text-sm font-bold text-zinc-950 uppercase tracking-wider mb-4">
          Tambah Layanan Baru
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-sm">
          <div className="lg:col-span-6">
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama Layanan (contoh: Gentleman Haircut)"
              className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all text-sm font-medium"
            />
          </div>
          <div className="lg:col-span-4">
            <input
              type="number"
              required
              min="0"
              value={harga}
              onChange={(e) => setHarga(e.target.value)}
              placeholder="Tarif Rp (contoh: 50000)"
              className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all text-sm font-mono font-bold"
            />
          </div>
          <div className="lg:col-span-2">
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
            Total: <strong className="text-zinc-950 font-bold">{filteredData.length} Layanan</strong>
          </span>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari layanan..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[650px]">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-zinc-600 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-6 w-16">No</th>
                <th className="py-4 px-6 min-w-[220px]">Nama Paket Layanan</th>
                <th className="py-4 px-6 min-w-[160px]">Tarif Resmi</th>
                <th className="py-4 px-6 text-right w-44 whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-14 text-center text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-950 mx-auto mb-2" />
                    Memuat katalog layanan...
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-14 text-center text-zinc-400">
                    Tidak ada paket layanan yang cocok.
                  </td>
                </tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="py-4 px-6 text-zinc-400 font-mono">{idx + 1}</td>
                    <td className="py-4 px-6 font-bold text-zinc-950 text-base">{item.nama}</td>
                    <td className="py-4 px-6 font-bold font-mono text-zinc-950 text-base">
                      {formatRupiah(item.harga)}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="px-3 py-1.5 rounded-lg text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 transition-colors text-xs font-bold"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors text-xs font-bold"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editItem && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-md p-7 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 mb-6">
              <h3 className="text-lg font-bold text-zinc-950">Edit Layanan</h3>
              <button onClick={() => setEditItem(null)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5 text-sm">
              <div>
                <label className="block text-zinc-800 font-semibold mb-2">Nama Layanan</label>
                <input
                  type="text"
                  required
                  value={editNama}
                  onChange={(e) => setEditNama(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-zinc-950 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-zinc-800 font-semibold mb-2">Tarif (Rp)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={editHarga}
                  onChange={(e) => setEditHarga(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 font-mono font-bold focus:outline-none focus:border-zinc-950 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-5 border-t border-zinc-100 mt-6">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="px-4 py-2.5 rounded-xl text-zinc-600 hover:bg-zinc-100 font-semibold text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white rounded-xl font-bold text-sm shadow-xs"
                >
                  {updating ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
