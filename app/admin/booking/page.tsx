'use client';

import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Search,
  CheckCircle,
  AlertCircle,
  Loader2,
  Trash2,
  MessageCircle,
  Clock,
  Check,
} from 'lucide-react';

interface Customer {
  id: number;
  nama: string;
  email: string;
  no_hp: string;
}

interface Layanan {
  id: number;
  nama: string;
  harga: number;
}

interface Barber {
  id: number;
  nama: string;
  pengalaman: string;
}

interface Booking {
  id: number;
  kode_booking: string;
  tanggal: string;
  jam: string;
  catatan: string | null;
  status: string;
  createdAt: string;
  customer: Customer;
  layanan: Layanan;
  barber: Barber;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AdminBookingPage() {
  const [data, setData] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Notifications
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/booking');
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json)) {
          setData(json);
        }
      }
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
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

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    try {
      setUpdatingId(id);
      const res = await fetch(`/api/booking/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await res.json();

      if (res.ok) {
        showAlert('success', `Status reservasi berhasil diubah menjadi "${newStatus}"`);
        setData((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
        );
      } else {
        showAlert('error', result.error || 'Gagal memperbarui status');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus riwayat reservasi ini?')) return;

    try {
      setUpdatingId(id);
      const res = await fetch(`/api/booking/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showAlert('success', 'Reservasi berhasil dihapus');
        setData((prev) => prev.filter((b) => b.id !== id));
      } else {
        showAlert('error', 'Gagal menghapus reservasi');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter calculations
  const totalCount = data.length;
  const pendingCount = data.filter((b) => b.status === 'Menunggu Konfirmasi').length;
  const confirmedCount = data.filter((b) => b.status === 'Dikonfirmasi').length;
  const completedCount = data.filter((b) => b.status === 'Selesai').length;

  const filteredData = data.filter((item) => {
    const matchesFilter =
      statusFilter === 'Semua' || item.status === statusFilter;

    const term = search.toLowerCase();
    const matchesSearch =
      item.kode_booking.toLowerCase().includes(term) ||
      item.customer.nama.toLowerCase().includes(term) ||
      item.customer.no_hp.includes(term) ||
      item.customer.email.toLowerCase().includes(term) ||
      item.layanan.nama.toLowerCase().includes(term) ||
      item.barber.nama.toLowerCase().includes(term);

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-zinc-200/90 gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            Jadwal Booking Pelanggan
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">
            Kelola antrean reservasi online yang diajukan oleh pelanggan secara langsung.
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

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-zinc-200 bg-white shadow-xs">
          <div className="text-xs sm:text-sm font-semibold text-zinc-500">Total Reservasi</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1">{totalCount}</div>
        </div>
        <div className="p-5 rounded-2xl border border-amber-300 bg-amber-50/60 shadow-xs">
          <div className="text-xs sm:text-sm font-semibold text-amber-800">Menunggu Konfirmasi</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-950 mt-1">{pendingCount}</div>
        </div>
        <div className="p-5 rounded-2xl border border-emerald-300 bg-emerald-50/60 shadow-xs">
          <div className="text-xs sm:text-sm font-semibold text-emerald-800">Telah Dikonfirmasi</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">{confirmedCount}</div>
        </div>
        <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50 shadow-xs">
          <div className="text-xs sm:text-sm font-semibold text-zinc-500">Selesai</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-zinc-800 mt-1">{completedCount}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
          {/* Status Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {['Semua', 'Menunggu Konfirmasi', 'Dikonfirmasi', 'Selesai', 'Dibatalkan'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-zinc-950 text-white shadow-xs'
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode, nama, kapster..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950 focus:bg-white transition-all"
            />
          </div>
        </div>

        {/* Bookings Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[760px]">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-zinc-600 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-6 min-w-[180px]">Kode / Pelanggan</th>
                <th className="py-4 px-6 min-w-[200px]">Layanan &amp; Kapster</th>
                <th className="py-4 px-6 min-w-[150px]">Jadwal Kunjungan</th>
                <th className="py-4 px-6 min-w-[140px]">Status</th>
                <th className="py-4 px-6 text-right min-w-[170px] whitespace-nowrap">Aksi Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-950 mx-auto mb-2" />
                    Memuat data reservasi...
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 text-center text-zinc-400">
                    Tidak ada data reservasi yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => {
                  let badgeClass = 'bg-amber-50 text-amber-800 border-amber-300 font-bold';
                  if (item.status === 'Dikonfirmasi') {
                    badgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold';
                  } else if (item.status === 'Selesai') {
                    badgeClass = 'bg-zinc-100 text-zinc-800 border-zinc-300 font-bold';
                  } else if (item.status === 'Dibatalkan') {
                    badgeClass = 'bg-red-50 text-red-800 border-red-300 font-bold';
                  }

                  const cleanPhone = item.customer.no_hp.startsWith('0')
                    ? '62' + item.customer.no_hp.slice(1)
                    : item.customer.no_hp;

                  const isUpdating = updatingId === item.id;

                  return (
                    <tr key={item.id} className="hover:bg-zinc-50/60 transition-colors">
                      {/* Customer Info */}
                      <td className="py-4 px-6">
                        <div className="font-mono text-xs font-bold text-zinc-950">
                          {item.kode_booking}
                        </div>
                        <div className="font-bold text-zinc-950 text-base mt-0.5">
                          {item.customer.nama}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <a
                            href={`https://wa.me/${cleanPhone}?text=Halo%20${encodeURIComponent(item.customer.nama)},%20terkait%20booking%20barbershop%20Anda%20(${item.kode_booking})`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-emerald-700 hover:text-emerald-800 font-semibold"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{item.customer.no_hp}</span>
                          </a>
                        </div>
                      </td>

                      {/* Layanan & Kapster */}
                      <td className="py-4 px-6">
                        <div className="font-bold text-zinc-950 text-base">
                          {item.layanan.nama}
                        </div>
                        <div className="text-xs font-mono font-semibold text-zinc-500">
                          {formatRupiah(item.layanan.harga)}
                        </div>
                        <div className="text-xs sm:text-sm text-zinc-600 mt-1">
                          Kapster: <strong className="text-zinc-950 font-bold">{item.barber.nama}</strong>
                        </div>
                        {item.catatan && (
                          <div className="text-xs text-zinc-500 italic mt-1 max-w-xs truncate bg-zinc-50 p-1.5 rounded-md border border-zinc-100">
                            &ldquo;{item.catatan}&rdquo;
                          </div>
                        )}
                      </td>

                      {/* Jadwal */}
                      <td className="py-4 px-6">
                        <div className="font-mono text-sm font-bold text-zinc-950">
                          {item.tanggal}
                        </div>
                        <div className="text-xs font-mono text-zinc-600 flex items-center gap-1 mt-0.5 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{item.jam} WIB</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full border text-xs whitespace-nowrap ${badgeClass}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2 flex-nowrap justify-end">
                          {item.status === 'Menunggu Konfirmasi' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'Dikonfirmasi')}
                              disabled={isUpdating}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center gap-1.5 disabled:opacity-50 shadow-xs"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Konfirmasi</span>
                            </button>
                          )}

                          {item.status === 'Dikonfirmasi' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'Selesai')}
                              disabled={isUpdating}
                              className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white font-bold text-xs transition-colors flex items-center gap-1.5 disabled:opacity-50 shadow-xs"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Selesai</span>
                            </button>
                          )}

                          {item.status !== 'Dibatalkan' && item.status !== 'Selesai' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'Dibatalkan')}
                              disabled={isUpdating}
                              className="px-3 py-1.5 rounded-lg text-amber-800 hover:bg-amber-50 border border-amber-300 transition-colors text-xs font-bold disabled:opacity-50"
                            >
                              Batal
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(item.id)}
                            disabled={isUpdating}
                            title="Hapus data"
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
