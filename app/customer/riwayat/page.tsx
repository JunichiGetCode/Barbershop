'use client';

import React, { Suspense, useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { getTodayWibDateStr } from '@/lib/security';
import CustomerHeader, { CustomerHeaderInfo } from '@/components/CustomerHeader';
import {
  BARBERSHOP_WA_NUMBER,
  buildBarbershopContactUrl,
  buildCustomerBookingWaMessage,
  buildWhatsAppUrl,
} from '@/lib/whatsapp';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Pencil,
  Trash2,
  RefreshCw,
  Clock,
  MessageCircle,
  X,
} from 'lucide-react';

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

function formatCreatedAt(dateStr: string, lang: 'id' | 'en') {
  return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr));
}

function RiwayatContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();

  const bookedCode = searchParams.get('booked');

  const [customer, setCustomer] = useState<CustomerHeaderInfo | null>(null);
  const [layanans, setLayanans] = useState<Layanan[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [busyBookingId, setBusyBookingId] = useState<number | null>(null);

  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Edit Modal states
  const [editItem, setEditItem] = useState<Booking | null>(null);
  const [editLayananId, setEditLayananId] = useState<number | ''>('');
  const [editBarberId, setEditBarberId] = useState<number | ''>('');
  const [editTanggal, setEditTanggal] = useState('');
  const [editJam, setEditJam] = useState('');
  const [editTimeWarning, setEditTimeWarning] = useState('');
  const [editCatatan, setEditCatatan] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editBookedSlots, setEditBookedSlots] = useState<string[]>([]);

  useEffect(() => {
    if (!editItem || !editBarberId || !editTanggal) {
      setEditBookedSlots([]);
      return;
    }

    let cancelled = false;
    async function fetchEditSlots() {
      try {
        const res = await fetch(
          `/api/customer/options?barberId=${editBarberId}&tanggal=${encodeURIComponent(editTanggal)}&excludeBookingId=${editItem!.id}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.bookedSlots)) {
          setEditBookedSlots(data.bookedSlots);
          setEditJam((prev) => {
            if (prev && data.bookedSlots.includes(prev)) {
              setEditTimeWarning(
                lang === 'id'
                  ? `Sudah di-book untuk jam ${prev} WIB pada kapster/tanggal ini. Silakan pilih jam lain.`
                  : `${prev} WIB is already booked for this barber/date. Please choose another time.`
              );
              return '';
            }
            return prev;
          });
        }
      } catch {
        // ignore network error
      }
    }

    fetchEditSlots();
    return () => {
      cancelled = true;
    };
  }, [editItem, editBarberId, editTanggal, lang]);

  const loadBookings = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const bookingsRes = await fetch('/api/customer/booking', { cache: 'no-store' });
      if (bookingsRes.status === 401) {
        router.push('/customer/login');
        return;
      }
      const bookingsData = await bookingsRes.json();
      if (bookingsData.bookings) setBookings(bookingsData.bookings);
    } catch (err) {
      console.error('Failed to refresh booking history', err);
    } finally {
      if (isRefresh) setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [meRes, optionsRes, bookingsRes] = await Promise.all([
          fetch('/api/customer/auth/me'),
          fetch('/api/customer/options'),
          fetch('/api/customer/booking', { cache: 'no-store' }),
        ]);

        if (meRes.status === 401) {
          router.push('/customer/login');
          return;
        }

        const [meData, optionsData, bookingsData] = await Promise.all([
          meRes.json(),
          optionsRes.json(),
          bookingsRes.json(),
        ]);

        if (meData.customer) setCustomer(meData.customer);
        if (optionsData.layanans) setLayanans(optionsData.layanans);
        if (optionsData.barbers) setBarbers(optionsData.barbers);
        if (bookingsData.bookings) setBookings(bookingsData.bookings);
      } catch (err) {
        console.error('Failed to load order history', err);
      } finally {
        setLoadingInitial(false);
      }
    }

    loadInitialData();
  }, [router]);

  const showNotice = (type: 'success' | 'error', message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 5000);
  };

  const handleCancelBooking = async (id: number) => {
    if (
      !confirm(
        lang === 'id'
          ? 'Yakin ingin membatalkan jadwal reservasi ini?'
          : 'Are you sure you want to cancel this booking?'
      )
    )
      return;

    setBusyBookingId(id);
    try {
      const res = await fetch(`/api/customer/booking/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' }),
      });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
        showNotice(
          'success',
          lang === 'id'
            ? `Reservasi ${data.booking.kode_booking} berhasil dibatalkan.`
            : `Booking ${data.booking.kode_booking} has been cancelled.`
        );
      } else {
        showNotice('error', data.error || 'Gagal membatalkan reservasi.');
      }
    } finally {
      setBusyBookingId(null);
    }
  };

  const handleDeleteBooking = async (id: number) => {
    if (
      !confirm(
        lang === 'id'
          ? 'Hapus riwayat reservasi ini?'
          : 'Remove this booking from history?'
      )
    )
      return;

    setBusyBookingId(id);
    try {
      const res = await fetch(`/api/customer/booking/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
        showNotice(
          'success',
          lang === 'id' ? 'Riwayat reservasi dihapus.' : 'Booking removed from history.'
        );
      }
    } finally {
      setBusyBookingId(null);
    }
  };

  const openEditModal = (b: Booking) => {
    setEditItem(b);
    setEditLayananId(b.layananId || b.layanan?.id || '');
    setEditBarberId(b.barberId || b.barber?.id || '');
    setEditTanggal(b.tanggal);
    setEditJam(b.jam);
    setEditTimeWarning('');
    setEditCatatan(b.catatan || '');
  };

  const handleEditManualJamChange = (val: string) => {
    if (!val) {
      setEditJam('');
      setEditTimeWarning('');
      return;
    }
    if (val < OPENING_TIME || val > CLOSING_TIME) {
      setEditJam('');
      setEditTimeWarning(
        lang === 'id'
          ? `Jam ${val} WIB di luar jam operasional (${OPENING_TIME} – ${CLOSING_TIME} WIB).`
          : `${val} WIB is outside operating hours (${OPENING_TIME} – ${CLOSING_TIME} WIB).`
      );
      return;
    }
    if (editBookedSlots.includes(val)) {
      setEditJam('');
      setEditTimeWarning(
        lang === 'id'
          ? `Sudah di-book untuk jam ${val} WIB oleh pelanggan lain untuk kapster ini. Tidak dapat memilih jam tersebut.`
          : `${val} WIB is already booked by another customer for this barber.`
      );
      return;
    }
    setEditTimeWarning('');
    setEditJam(val);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;

    if (!editJam) {
      setEditTimeWarning(
        lang === 'id'
          ? 'Silakan pilih atau ketik jam kedatangan yang tersedia.'
          : 'Please pick or type an available arrival time.'
      );
      return;
    }
    if (editBookedSlots.includes(editJam)) {
      setEditTimeWarning(
        lang === 'id'
          ? `Sudah di-book untuk jam ${editJam} WIB oleh pelanggan lain untuk kapster ini.`
          : `${editJam} WIB is already booked by another customer.`
      );
      setEditJam('');
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(`/api/customer/booking/${editItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          layananId: editLayananId,
          barberId: editBarberId,
          tanggal: editTanggal,
          jam: editJam,
          catatan: editCatatan,
        }),
      });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBookings((prev) => prev.map((b) => (b.id === editItem.id ? data.booking : b)));
        setEditItem(null);
        showNotice(
          'success',
          lang === 'id'
            ? `Jadwal reservasi ${editItem.kode_booking} berhasil diperbarui.`
            : `Booking ${editItem.kode_booking} updated successfully.`
        );
      } else {
        showNotice('error', data.error || 'Gagal memperbarui jadwal.');
      }
    } finally {
      setSavingEdit(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center text-zinc-600">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-zinc-950" />
        <span className="text-sm font-semibold">
          {lang === 'id' ? 'Memuat riwayat pesanan...' : 'Loading your order history...'}
        </span>
      </div>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === 'Menunggu Konfirmasi').length;
  const confirmedCount = bookings.filter((b) => b.status === 'Dikonfirmasi').length;
  const completedCount = bookings.filter((b) => b.status === 'Selesai').length;

  const filteredBookings = bookings.filter((b) =>
    statusFilter === 'Semua' ? true : b.status === statusFilter
  );

  const getStatusMessage = (status: string) => {
    if (status === 'Menunggu Konfirmasi') {
      return lang === 'id'
        ? 'Menunggu konfirmasi jadwal dari kasir barbershop.'
        : 'Waiting for barbershop confirmation.';
    }
    if (status === 'Dikonfirmasi') {
      return lang === 'id'
        ? 'Jadwal telah dikonfirmasi! Datang 5–10 menit sebelum waktu booking.'
        : 'Confirmed! Please arrive 5–10 minutes prior to your slot.';
    }
    if (status === 'Selesai') {
      return lang === 'id'
        ? 'Layanan potong rambut selesai. Terima kasih atas kunjungan Anda.'
        : 'Service completed. Thank you for visiting!';
    }
    return lang === 'id' ? 'Reservasi ini telah dibatalkan.' : 'This booking was cancelled.';
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 selection:bg-zinc-900 selection:text-white">
      <CustomerHeader customer={customer} bookingCount={bookings.length} />

      <main className="max-w-6xl mx-auto px-6 py-10 sm:py-12 space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-zinc-200/90">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
              {lang === 'id' ? 'Riwayat Pesanan Saya' : 'My Order History'}
            </h1>
            <p className="text-base text-zinc-600 mt-1.5">
              {lang === 'id'
                ? 'Pantau status konfirmasi reservasi, ubah jadwal kedatangan, atau lihat riwayat booking Anda.'
                : 'Track live booking status updates, reschedule, or review your appointment history.'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 flex-wrap">
            <a
              href={buildBarbershopContactUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/80 text-emerald-800 text-sm font-semibold transition-all shadow-xs"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>{lang === 'id' ? 'Chat WA Barbershop' : 'WhatsApp Us'}</span>
            </a>

            <button
              type="button"
              onClick={() => loadBookings(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-sm font-semibold transition-all shadow-xs"
            >
              <RefreshCw className={`w-4 h-4 text-zinc-600 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{lang === 'id' ? 'Cek Pembaruan' : 'Refresh Status'}</span>
            </button>

            <Link
              href="/customer/booking"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-bold transition-all shadow-sm"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>{lang === 'id' ? 'Booking Baru' : 'New Booking'}</span>
            </Link>
          </div>
        </div>

        {/* Newly Booked Banner */}
        {bookedCode && (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3.5 shadow-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm sm:text-base">
                {lang === 'id'
                  ? `Booking Berhasil Diajukan (${bookedCode})`
                  : `Booking Submitted Successfully (${bookedCode})`}
              </p>
              <p className="text-xs sm:text-sm text-emerald-800 mt-1">
                {lang === 'id'
                  ? 'Pesanan Anda telah masuk antrean. Halaman ini menampilkan pembaruan status reservasi secara langsung.'
                  : 'Your appointment is queued. Check this page anytime for live status confirmation updates.'}
              </p>
            </div>
          </div>
        )}

        {/* Action Feedback Banner */}
        {notice && (
          <div
            className={`p-4 rounded-xl border text-sm flex items-center gap-3 font-medium ${
              notice.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-red-50 text-red-800 border-red-300'
            }`}
          >
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{notice.message}</span>
          </div>
        )}

        {/* Stat Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl border border-zinc-200 bg-white shadow-xs">
            <div className="text-xs sm:text-sm font-semibold text-zinc-500">
              {lang === 'id' ? 'Total Pesanan' : 'Total Orders'}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1">
              {bookings.length}
            </div>
          </div>
          <div className="p-5 rounded-2xl border border-amber-300 bg-amber-50/60 shadow-xs">
            <div className="text-xs sm:text-sm font-semibold text-amber-800">
              {lang === 'id' ? 'Menunggu Konfirmasi' : 'Pending'}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-950 mt-1">
              {pendingCount}
            </div>
          </div>
          <div className="p-5 rounded-2xl border border-emerald-300 bg-emerald-50/60 shadow-xs">
            <div className="text-xs sm:text-sm font-semibold text-emerald-800">
              {lang === 'id' ? 'Dikonfirmasi' : 'Confirmed'}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
              {confirmedCount}
            </div>
          </div>
          <div className="p-5 rounded-2xl border border-zinc-200 bg-white shadow-xs">
            <div className="text-xs sm:text-sm font-semibold text-zinc-500">
              {lang === 'id' ? 'Selesai' : 'Completed'}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-zinc-800 mt-1">
              {completedCount}
            </div>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {['Semua', 'Menunggu Konfirmasi', 'Dikonfirmasi', 'Selesai', 'Dibatalkan'].map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-zinc-950 text-white shadow-xs'
                    : 'bg-white border border-zinc-200 hover:border-zinc-300 text-zinc-600'
                }`}
              >
                {status === 'Semua' && lang === 'en' ? 'All' : status}
              </button>
            )
          )}
        </div>

        {/* Orders List */}
        {filteredBookings.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-2xl py-16 px-6 text-center shadow-xs">
            <Calendar className="w-11 h-11 mx-auto mb-3 text-zinc-300 stroke-[1.5]" />
            <p className="font-bold text-zinc-900 text-lg">
              {bookings.length === 0
                ? lang === 'id'
                  ? 'Belum Ada Pesanan Booking'
                  : 'No Bookings Yet'
                : lang === 'id'
                ? 'Tidak Ada Pesanan di Kategori Ini'
                : 'No Bookings Match This Filter'}
            </p>
            <p className="text-sm text-zinc-500 mt-1 max-w-md mx-auto">
              {bookings.length === 0
                ? lang === 'id'
                  ? 'Ajukan jadwal potong rambut pertama Anda sekarang agar tidak perlu menunggu antrean.'
                  : 'Book your first haircut appointment online now.'
                : lang === 'id'
                ? 'Pilih filter lain atau buat reservasi jadwal baru.'
                : 'Select another filter or submit a new booking.'}
            </p>
            {bookings.length === 0 && (
              <Link
                href="/customer/booking"
                className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-bold transition-all"
              >
                <CalendarPlus className="w-4 h-4" />
                <span>{lang === 'id' ? 'Buat Booking Sekarang' : 'Book Now'}</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredBookings.map((booking) => {
              let badgeClass = 'bg-amber-50 text-amber-800 border-amber-300 font-bold';
              if (booking.status === 'Dikonfirmasi') {
                badgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold';
              } else if (booking.status === 'Selesai') {
                badgeClass = 'bg-zinc-100 text-zinc-800 border-zinc-300 font-bold';
              } else if (booking.status === 'Dibatalkan') {
                badgeClass = 'bg-red-50 text-red-800 border-red-300 font-bold';
              }

              const isHighlighted = bookedCode && booking.kode_booking === bookedCode;
              const isBusy = busyBookingId === booking.id;

              return (
                <div
                  key={booking.id}
                  className={`p-6 rounded-2xl border bg-white transition-all text-sm flex flex-col justify-between gap-4 shadow-xs ${
                    isHighlighted
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-sm font-bold text-zinc-950 block">
                          {booking.kode_booking}
                        </span>
                        <span className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {formatCreatedAt(booking.createdAt, lang)}
                        </span>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full border text-xs whitespace-nowrap ${badgeClass}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-zinc-100 space-y-2 text-zinc-600">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium shrink-0">
                          {lang === 'id' ? 'Layanan' : 'Service'}
                        </span>
                        <span className="font-bold text-zinc-950 text-right">
                          {booking.layanan?.nama} ({formatRupiah(booking.layanan?.harga || 0)})
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium shrink-0">
                          {lang === 'id' ? 'Kapster' : 'Barber'}
                        </span>
                        <span className="font-bold text-zinc-950 text-right">
                          {booking.barber?.nama}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-medium shrink-0">
                          {lang === 'id' ? 'Jadwal Kunjungan' : 'Schedule'}
                        </span>
                        <span className="font-mono text-zinc-950 font-bold text-right">
                          {booking.tanggal} @ {booking.jam} WIB
                        </span>
                      </div>
                    </div>

                    {booking.catatan && (
                      <div className="text-xs text-zinc-600 italic bg-zinc-50 p-3 rounded-xl border border-zinc-100 break-words">
                        &ldquo;{booking.catatan}&rdquo;
                      </div>
                    )}

                    <div className="text-xs px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200/70 text-zinc-600">
                      {getStatusMessage(booking.status)}
                    </div>
                  </div>

                  {/* CRUD & WhatsApp Actions */}
                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2 flex-wrap">
                    {(booking.status === 'Menunggu Konfirmasi' ||
                      booking.status === 'Dikonfirmasi') ? (
                      <a
                        href={buildWhatsAppUrl(
                          BARBERSHOP_WA_NUMBER,
                          buildCustomerBookingWaMessage(booking, lang)
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{lang === 'id' ? 'Konfirmasi via WA' : 'Confirm via WA'}</span>
                      </a>
                    ) : (
                      <span />
                    )}

                    <div className="flex items-center gap-2">
                      {booking.status === 'Menunggu Konfirmasi' && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openEditModal(booking)}
                            className="px-3.5 py-2 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-zinc-800 text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{lang === 'id' ? 'Ubah Jadwal' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleCancelBooking(booking.id)}
                            className="px-3.5 py-2 rounded-xl border border-amber-300 text-amber-800 hover:bg-amber-50 text-xs font-bold"
                          >
                            {lang === 'id' ? 'Batalkan' : 'Cancel'}
                          </button>
                        </>
                      )}
                      {(booking.status === 'Dibatalkan' || booking.status === 'Selesai') && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteBooking(booking.id)}
                          className="px-3.5 py-2 rounded-xl text-zinc-500 hover:text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{lang === 'id' ? 'Hapus Riwayat' : 'Remove'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Edit Booking Modal */}
      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-lg p-6 sm:p-7 shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-100">
              <div>
                <h3 className="text-lg font-bold text-zinc-950">
                  {lang === 'id' ? 'Ubah Jadwal Reservasi' : 'Edit Appointment'}
                </h3>
                <p className="text-xs font-mono text-zinc-500">{editItem.kode_booking}</p>
              </div>
              <button
                onClick={() => setEditItem(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  {lang === 'id' ? 'Paket Layanan' : 'Service Package'}
                </label>
                <select
                  value={editLayananId}
                  onChange={(e) => setEditLayananId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl bg-white focus:outline-none focus:border-zinc-950"
                >
                  {layanans.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nama} ({formatRupiah(l.harga)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  {lang === 'id' ? 'Kapster / Barber' : 'Barber'}
                </label>
                <select
                  value={editBarberId}
                  onChange={(e) => setEditBarberId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl bg-white focus:outline-none focus:border-zinc-950"
                >
                  {barbers.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    {lang === 'id' ? 'Tanggal' : 'Date'}
                  </label>
                  <input
                    type="date"
                    required
                    min={getTodayWibDateStr()}
                    value={editTanggal}
                    onChange={(e) => setEditTanggal(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="block font-semibold text-zinc-700">
                    {lang === 'id'
                      ? `Jam Kedatangan (${OPENING_TIME} – ${CLOSING_TIME} WIB)`
                      : `Arrival Time (${OPENING_TIME} – ${CLOSING_TIME} WIB)`}
                  </label>

                  {/* Preset slot tersedia saja (yang sudah di-book disembunyikan) */}
                  <div className="flex flex-wrap gap-1.5">
                    {TIME_SLOTS.filter((s) => !editBookedSlots.includes(s)).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleEditManualJamChange(s)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold transition-all ${
                          editJam === s
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  {/* Input manual jam */}
                  <div className="flex items-center gap-2.5">
                    <input
                      type="time"
                      min={OPENING_TIME}
                      max={CLOSING_TIME}
                      value={editJam}
                      onChange={(e) => handleEditManualJamChange(e.target.value)}
                      className={`w-40 px-3 py-2 border rounded-xl bg-white font-mono text-sm font-bold focus:outline-none ${
                        editTimeWarning
                          ? 'border-red-400 focus:border-red-500'
                          : 'border-zinc-300 focus:border-zinc-950'
                      }`}
                    />
                    <span className="text-xs text-zinc-500">
                      {lang === 'id' ? 'Atau ketik jam manual' : 'Or enter custom time'}
                    </span>
                  </div>

                  {editTimeWarning && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      <span>{editTimeWarning}</span>
                    </div>
                  )}

                  {editBookedSlots.length > 0 && (
                    <p className="text-[11px] text-zinc-500">
                      {lang === 'id' ? 'Sudah di-book: ' : 'Already booked: '}
                      <span className="font-mono font-semibold text-zinc-700">
                        {editBookedSlots.join(', ')}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">
                  {lang === 'id' ? 'Catatan' : 'Notes'}
                </label>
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
                  {lang === 'id' ? 'Batal' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={savingEdit || Boolean(editTimeWarning)}
                  className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {savingEdit
                    ? '...'
                    : lang === 'id'
                    ? 'Simpan Perubahan'
                    : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CustomerRiwayatPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center text-zinc-600">
          <Loader2 className="w-8 h-8 animate-spin text-zinc-950" />
        </div>
      }
    >
      <RiwayatContent />
    </Suspense>
  );
}
