'use client';

import React, { useState, useEffect } from 'react';
import { buildAdminBookingWaMessage, buildWhatsAppUrl } from '@/lib/whatsapp';
import {
  Search,
  CheckCircle,
  AlertCircle,
  Loader2,
  Trash2,
  MessageCircle,
  Clock,
  Check,
  Pencil,
  Receipt,
  X,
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
  layananId: number;
  barberId: number;
  tanggal: string;
  jam: string;
  catatan: string | null;
  status: string;
  createdAt: string;
  customer: Customer;
  layanan: Layanan;
  barber: Barber;
}

const TIME_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:30',
  '19:30',
  '20:30',
];

const OPENING_TIME = '09:00';
const CLOSING_TIME = '21:00';

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AdminBookingPage() {
  const [data, setData] = useState<Booking[]>([]);
  const [layanans, setLayanans] = useState<Layanan[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  // Edit Modal State
  const [editItem, setEditItem] = useState<Booking | null>(null);
  const [editTanggal, setEditTanggal] = useState('');
  const [editJam, setEditJam] = useState('');
  const [editTimeWarning, setEditTimeWarning] = useState('');
  const [editLayananId, setEditLayananId] = useState<number | ''>('');
  const [editBarberId, setEditBarberId] = useState<number | ''>('');
  const [editStatus, setEditStatus] = useState('Menunggu Konfirmasi');
  const [editCatatan, setEditCatatan] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Hitung jam yang sudah terisi untuk kapster & tanggal yang sedang diedit (kecuali booking ini sendiri)
  const adminEditBookedSlots = editItem
    ? Array.from(
        new Set(
          data
            .filter(
              (b) =>
                b.id !== editItem.id &&
                b.barberId === Number(editBarberId) &&
                b.tanggal === editTanggal &&
                (b.status === 'Menunggu Konfirmasi' || b.status === 'Dikonfirmasi')
            )
            .map((b) => b.jam)
        )
      ).sort()
    : [];

  // Notifications
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bkgRes, layRes, barRes] = await Promise.all([
        fetch('/api/booking'),
        fetch('/api/layanan'),
        fetch('/api/barber'),
      ]);
      const [bkgJson, layJson, barJson] = await Promise.all([
        bkgRes.json(),
        layRes.json(),
        barRes.json(),
      ]);
      if (Array.isArray(bkgJson)) setData(bkgJson);
      if (Array.isArray(layJson)) setLayanans(layJson);
      if (Array.isArray(barJson)) setBarbers(barJson);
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

  const handleUpdateStatus = async (id: number, newStatus: string, recordToPos = false) => {
    try {
      setUpdatingId(id);
      const res = await fetch(`/api/booking/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, recordToPos }),
      });

      const result = await res.json();

      if (res.ok) {
        showAlert(
          'success',
          recordToPos
            ? 'Reservasi selesai & otomatis tercatat ke Transaksi Kasir POS!'
            : `Status reservasi berhasil diubah menjadi "${newStatus}"`
        );
        setData((prev) => prev.map((b) => (b.id === id ? result : b)));
      } else {
        showAlert('error', result.error || 'Gagal memperbarui status');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenEdit = (item: Booking) => {
    setEditItem(item);
    setEditTanggal(item.tanggal);
    setEditJam(item.jam);
    setEditTimeWarning('');
    setEditLayananId(item.layananId || item.layanan?.id || '');
    setEditBarberId(item.barberId || item.barber?.id || '');
    setEditStatus(item.status);
    setEditCatatan(item.catatan || '');
  };

  const handleAdminEditJamChange = (val: string) => {
    if (!val) {
      setEditJam('');
      setEditTimeWarning('');
      return;
    }
    if (val < OPENING_TIME || val > CLOSING_TIME) {
      setEditJam('');
      setEditTimeWarning(`Jam ${val} WIB di luar jam operasional (${OPENING_TIME} – ${CLOSING_TIME} WIB).`);
      return;
    }
    if (
      (editStatus === 'Menunggu Konfirmasi' || editStatus === 'Dikonfirmasi') &&
      adminEditBookedSlots.includes(val)
    ) {
      setEditJam('');
      setEditTimeWarning(`Sudah di-book untuk jam ${val} WIB oleh pelanggan lain untuk kapster ini.`);
      return;
    }
    setEditTimeWarning('');
    setEditJam(val);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    if (!editJam) {
      setEditTimeWarning('Silakan pilih atau ketik jam kedatangan yang tersedia.');
      return;
    }

    try {
      setSavingEdit(true);
      const res = await fetch(`/api/booking/${editItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tanggal: editTanggal,
          jam: editJam,
          layananId: editLayananId,
          barberId: editBarberId,
          status: editStatus,
          catatan: editCatatan,
        }),
      });
      const result = await res.json();
      if (res.ok) {
        setData((prev) => prev.map((b) => (b.id === editItem.id ? result : b)));
        setEditItem(null);
        showAlert('success', 'Data jadwal reservasi berhasil diperbarui');
      } else {
        showAlert('error', result.error || 'Gagal menyimpan perubahan');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setSavingEdit(false);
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

  const totalCount = data.length;
  const pendingCount = data.filter((b) => b.status === 'Menunggu Konfirmasi').length;
  const confirmedCount = data.filter((b) => b.status === 'Dikonfirmasi').length;
  const completedCount = data.filter((b) => b.status === 'Selesai').length;

  const filteredData = data.filter((item) => {
    const matchesFilter = statusFilter === 'Semua' || item.status === statusFilter;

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
            Verifikasi reservasi, ubah jadwal, atau selesaikan booking langsung ke Kasir POS.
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
          <table className="w-full text-left border-collapse text-sm min-w-[820px]">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-zinc-600 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-5 min-w-[170px]">Kode / Pelanggan</th>
                <th className="py-4 px-5 min-w-[200px]">Layanan &amp; Kapster</th>
                <th className="py-4 px-5 min-w-[140px]">Jadwal Kunjungan</th>
                <th className="py-4 px-5 min-w-[140px]">Status</th>
                <th className="py-4 px-5 text-right min-w-[210px] whitespace-nowrap">Aksi</th>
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

                  const waUrl = buildWhatsAppUrl(
                    item.customer.no_hp,
                    buildAdminBookingWaMessage(item)
                  );

                  const isUpdating = updatingId === item.id;

                  return (
                    <tr key={item.id} className="hover:bg-zinc-50/60 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-mono text-xs font-bold text-zinc-950">
                          {item.kode_booking}
                        </div>
                        <div className="font-bold text-zinc-950 text-base mt-0.5">
                          {item.customer.nama}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Kirim pesan detail booking via WhatsApp"
                            className="inline-flex items-center gap-1.5 text-xs text-emerald-700 hover:text-emerald-800 font-semibold"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{item.customer.no_hp}</span>
                          </a>
                        </div>
                      </td>

                      <td className="py-4 px-5">
                        <div className="font-bold text-zinc-950 text-sm sm:text-base">
                          {item.layanan.nama}
                        </div>
                        <div className="text-xs font-mono font-semibold text-zinc-500">
                          {formatRupiah(item.layanan.harga)}
                        </div>
                        <div className="text-xs text-zinc-600 mt-1">
                          Kapster: <strong className="text-zinc-950 font-bold">{item.barber.nama}</strong>
                        </div>
                        {item.catatan && (
                          <div className="text-xs text-zinc-500 italic mt-1 max-w-xs truncate bg-zinc-50 p-1.5 rounded-md border border-zinc-100">
                            &ldquo;{item.catatan}&rdquo;
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-5 whitespace-nowrap">
                        <div className="font-mono text-sm font-bold text-zinc-950">
                          {item.tanggal}
                        </div>
                        <div className="text-xs font-mono text-zinc-600 flex items-center gap-1 mt-0.5 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{item.jam} WIB</span>
                        </div>
                      </td>

                      <td className="py-4 px-5 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full border text-xs whitespace-nowrap ${badgeClass}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          {item.status === 'Menunggu Konfirmasi' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'Dikonfirmasi')}
                              disabled={isUpdating}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Konfirmasi</span>
                            </button>
                          )}

                          {item.status === 'Dikonfirmasi' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'Selesai', true)}
                              disabled={isUpdating}
                              title="Selesaikan & catat otomatis ke Transaksi Kasir POS"
                              className="px-2.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-white font-bold text-xs transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              <span>Selesai &amp; Kasir</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleOpenEdit(item)}
                            disabled={isUpdating}
                            className="px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-bold text-xs inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          {item.status !== 'Dibatalkan' && item.status !== 'Selesai' && (
                            <button
                              onClick={() => handleUpdateStatus(item.id, 'Dibatalkan')}
                              disabled={isUpdating}
                              className="px-2.5 py-1.5 rounded-lg text-amber-800 hover:bg-amber-50 border border-amber-300 transition-colors text-xs font-bold disabled:opacity-50"
                            >
                              Batal
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(item.id)}
                            disabled={isUpdating}
                            title="Hapus"
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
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

      {/* Edit Booking Modal */}
      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-lg p-6 sm:p-7 shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-100">
              <div>
                <h3 className="text-lg font-bold text-zinc-950">Edit Reservasi Pelanggan</h3>
                <p className="text-xs font-mono text-zinc-500">
                  {editItem.kode_booking} &bull; {editItem.customer.nama}
                </p>
              </div>
              <button
                onClick={() => setEditItem(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Paket Layanan</label>
                  <select
                    value={editLayananId}
                    onChange={(e) => setEditLayananId(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-zinc-300 rounded-xl bg-white focus:outline-none focus:border-zinc-950"
                  >
                    {layanans.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nama} ({formatRupiah(l.harga)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Kapster</label>
                  <select
                    value={editBarberId}
                    onChange={(e) => setEditBarberId(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-zinc-300 rounded-xl bg-white focus:outline-none focus:border-zinc-950"
                  >
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={editTanggal}
                    onChange={(e) => setEditTanggal(e.target.value)}
                    className="w-full px-3 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full px-3 py-2.5 border border-zinc-300 rounded-xl bg-white focus:outline-none focus:border-zinc-950"
                  >
                    {['Menunggu Konfirmasi', 'Dikonfirmasi', 'Selesai', 'Dibatalkan'].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block font-semibold text-zinc-700">
                  Jam Kedatangan ({OPENING_TIME} – {CLOSING_TIME} WIB)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TIME_SLOTS.filter((slot) => !adminEditBookedSlots.includes(slot)).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => handleAdminEditJamChange(slot)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all ${
                        editJam === slot
                          ? 'border-zinc-950 bg-zinc-950 text-white'
                          : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="time"
                    min={OPENING_TIME}
                    max={CLOSING_TIME}
                    value={editJam}
                    onChange={(e) => handleAdminEditJamChange(e.target.value)}
                    className={`w-40 px-3 py-2 border rounded-xl bg-white font-mono text-sm font-bold focus:outline-none ${
                      editTimeWarning
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-zinc-300 focus:border-zinc-950'
                    }`}
                  />
                  <span className="text-xs text-zinc-500">Atau ketik jam manual</span>
                </div>
                {editTimeWarning && (
                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span>{editTimeWarning}</span>
                  </div>
                )}
                {adminEditBookedSlots.length > 0 && (
                  <p className="text-[11px] text-zinc-500">
                    Sudah di-book:{' '}
                    <span className="font-mono font-semibold text-zinc-700">
                      {adminEditBookedSlots.join(', ')}
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Catatan</label>
                <textarea
                  rows={2}
                  value={editCatatan}
                  onChange={(e) => setEditCatatan(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl resize-none focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-300 text-zinc-700 font-semibold hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdit || Boolean(editTimeWarning)}
                  className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
