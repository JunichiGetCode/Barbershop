'use client';

import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  Search,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';

interface Produk {
  id: number;
  nama_produk: string;
  harga: number;
  stok: number;
  createdAt: string;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ProdukPage() {
  const [data, setData] = useState<Produk[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Add form state
  const [namaProduk, setNamaProduk] = useState('');
  const [harga, setHarga] = useState('');
  const [stok, setStok] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edit modal state
  const [editItem, setEditItem] = useState<Produk | null>(null);
  const [editNama, setEditNama] = useState('');
  const [editHarga, setEditHarga] = useState('');
  const [editStok, setEditStok] = useState('');
  const [updating, setUpdating] = useState(false);

  // Feedback notifications
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/produk');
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
    if (!namaProduk.trim() || !harga || !stok) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/produk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_produk: namaProduk,
          harga,
          stok,
        }),
      });
      const result = await res.json();

      if (res.ok) {
        setNamaProduk('');
        setHarga('');
        setStok('');
        showAlert('success', 'Produk ritel berhasil ditambahkan');
        fetchData();
      } else {
        showAlert('error', result.error || 'Gagal menambahkan produk');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (item: Produk) => {
    setEditItem(item);
    setEditNama(item.nama_produk);
    setEditHarga(item.harga.toString());
    setEditStok(item.stok.toString());
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;

    try {
      setUpdating(true);
      const res = await fetch(`/api/produk/${editItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_produk: editNama,
          harga: editHarga,
          stok: editStok,
        }),
      });
      const result = await res.json();

      if (res.ok) {
        setEditItem(null);
        showAlert('success', 'Data produk berhasil diperbarui');
        fetchData();
      } else {
        showAlert('error', result.error || 'Gagal memperbarui produk');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus produk ini?')) return;

    try {
      const res = await fetch(`/api/produk/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showAlert('success', 'Produk berhasil dihapus');
        fetchData();
      } else {
        showAlert('error', 'Gagal menghapus data produk');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    }
  };

  const filteredData = data.filter((item) =>
    item.nama_produk.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-zinc-200/90 gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            Inventaris Produk Ritel
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">
            Katalog stok produk perawatan rambut, pomade, dan obat pangkas.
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
          Tambah Produk Baru
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 text-sm">
          <div className="sm:col-span-2 lg:col-span-5">
            <input
              type="text"
              required
              value={namaProduk}
              onChange={(e) => setNamaProduk(e.target.value)}
              placeholder="Nama Produk (contoh: Matte Pomade)"
              className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all text-sm font-medium"
            />
          </div>
          <div className="lg:col-span-3">
            <input
              type="number"
              required
              min="0"
              value={harga}
              onChange={(e) => setHarga(e.target.value)}
              placeholder="Harga Rp (contoh: 85000)"
              className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all text-sm font-mono font-bold"
            />
          </div>
          <div className="lg:col-span-2">
            <input
              type="number"
              required
              min="0"
              value={stok}
              onChange={(e) => setStok(e.target.value)}
              placeholder="Stok"
              className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all text-sm font-bold"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-2">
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
            Total: <strong className="text-zinc-950 font-bold">{filteredData.length} Produk</strong>
          </span>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[650px]">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-zinc-600 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-6 w-16">No</th>
                <th className="py-4 px-6 min-w-[200px]">Nama Produk</th>
                <th className="py-4 px-6 min-w-[150px]">Harga Jual</th>
                <th className="py-4 px-6 min-w-[120px]">Sisa Stok</th>
                <th className="py-4 px-6 text-right w-44 whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-950 mx-auto mb-2" />
                    Memuat inventaris produk...
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center text-zinc-400">
                    Tidak ada produk yang cocok.
                  </td>
                </tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="py-4 px-6 text-zinc-400 font-mono">{idx + 1}</td>
                    <td className="py-4 px-6 font-bold text-zinc-950 text-base">{item.nama_produk}</td>
                    <td className="py-4 px-6 font-bold font-mono text-zinc-950 text-base">
                      {formatRupiah(item.harga)}
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-bold text-zinc-900 bg-zinc-100 px-3 py-1 rounded-lg text-xs font-mono">
                        {item.stok} unit
                      </span>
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
              <h3 className="text-lg font-bold text-zinc-950">Edit Produk</h3>
              <button onClick={() => setEditItem(null)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5 text-sm">
              <div>
                <label className="block text-zinc-800 font-semibold mb-2">Nama Produk</label>
                <input
                  type="text"
                  required
                  value={editNama}
                  onChange={(e) => setEditNama(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-zinc-950 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-zinc-800 font-semibold mb-2">Harga (Rp)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={editHarga}
                  onChange={(e) => setEditHarga(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 font-mono font-bold focus:outline-none focus:border-zinc-950 text-sm"
                />
              </div>

              <div>
                <label className="block text-zinc-800 font-semibold mb-2">Stok Unit</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={editStok}
                  onChange={(e) => setEditStok(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 font-bold focus:outline-none focus:border-zinc-950 text-sm"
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
