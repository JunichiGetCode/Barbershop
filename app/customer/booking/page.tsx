'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import LanguageToggle from '@/components/LanguageToggle';
import {
  Calendar,
  Clock,
  Scissors,
  CheckCircle2,
  AlertCircle,
  Loader2,
  LogOut,
  CalendarCheck,
  Sparkles,
  Pencil,
  Trash2,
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

interface CustomerInfo {
  id: number;
  nama: string;
  email: string;
  no_hp: string;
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

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CustomerBookingPage() {
  const router = useRouter();
  const { t, lang } = useLanguage();

  const [customer, setCustomer] = useState<CustomerInfo | null>(null);
  const [layanans, setLayanans] = useState<Layanan[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [busyBookingId, setBusyBookingId] = useState<number | null>(null);

  // Create Form states
  const [selectedLayananId, setSelectedLayananId] = useState<number | ''>('');
  const [selectedBarberId, setSelectedBarberId] = useState<number | ''>('');
  const [tanggal, setTanggal] = useState('');
  const [jam, setJam] = useState('');
  const [catatan, setCatatan] = useState('');

  // Edit Modal states
  const [editItem, setEditItem] = useState<Booking | null>(null);
  const [editLayananId, setEditLayananId] = useState<number | ''>('');
  const [editBarberId, setEditBarberId] = useState<number | ''>('');
  const [editTanggal, setEditTanggal] = useState('');
  const [editJam, setEditJam] = useState('');
  const [editCatatan, setEditCatatan] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setTanggal(today);

    const params = new URLSearchParams(window.location.search);
    const paramLayanan = Number(params.get('layanan'));
    const paramBarber = Number(params.get('barber'));

    async function loadData() {
      try {
        const [meRes, optionsRes, bookingsRes] = await Promise.all([
          fetch('/api/customer/auth/me'),
          fetch('/api/customer/options'),
          fetch('/api/customer/booking'),
        ]);

        if (meRes.status === 401) {
          router.push('/customer/login');
          return;
        }

        const meData = await meRes.json();
        const optionsData = await optionsRes.json();
        const bookingsData = await bookingsRes.json();

        if (meData.customer) setCustomer(meData.customer);
        if (optionsData.layanans) {
          setLayanans(optionsData.layanans);
          if (paramLayanan && optionsData.layanans.some((l: Layanan) => l.id === paramLayanan)) {
            setSelectedLayananId(paramLayanan);
          } else if (optionsData.layanans.length > 0) {
            setSelectedLayananId(optionsData.layanans[0].id);
          }
        }
        if (optionsData.barbers) {
          setBarbers(optionsData.barbers);
          if (paramBarber && optionsData.barbers.some((b: Barber) => b.id === paramBarber)) {
            setSelectedBarberId(paramBarber);
          } else if (optionsData.barbers.length > 0) {
            setSelectedBarberId(optionsData.barbers[0].id);
          }
        }
        if (bookingsData.bookings) setBookings(bookingsData.bookings);
      } catch (err) {
        console.error('Failed to load customer booking data', err);
      } finally {
        setLoadingInitial(false);
      }
    }

    loadData();
  }, [router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/customer/auth/logout', { method: 'POST' });
      router.push('/customer/login');
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!selectedLayananId || !selectedBarberId || !tanggal || !jam) {
      setFormError(
        lang === 'id'
          ? 'Silakan lengkapi pilihan layanan, kapster, tanggal, dan jam.'
          : 'Please complete your service, barber, date, and arrival time.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/customer/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          layananId: selectedLayananId,
          barberId: selectedBarberId,
          tanggal,
          jam,
          catatan,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || 'Gagal membuat booking.');
        setSubmitting(false);
        return;
      }

      setFormSuccess(
        lang === 'id'
          ? `Booking berhasil diajukan! Kode Reservasi Anda: ${data.booking.kode_booking}`
          : `Appointment booked successfully! Booking Code: ${data.booking.kode_booking}`
      );
      setBookings((prev) => [data.booking, ...prev]);
      setCatatan('');
      setJam('');
      setSubmitting(false);
    } catch {
      setFormError(
        lang === 'id'
          ? 'Terjadi kendala jaringan saat membuat booking.'
          : 'Network error occurred while submitting booking.'
      );
      setSubmitting(false);
    }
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
    setEditCatatan(b.catatan || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;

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
        setFormSuccess(
          lang === 'id'
            ? `Jadwal reservasi ${editItem.kode_booking} berhasil diperbarui.`
            : `Booking ${editItem.kode_booking} updated successfully.`
        );
      } else {
        alert(data.error || 'Gagal memperbarui jadwal');
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const selectedLayanan = layanans.find((l) => l.id === Number(selectedLayananId));
  const selectedBarber = barbers.find((b) => b.id === Number(selectedBarberId));

  if (loadingInitial) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center text-zinc-600">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-zinc-950" />
        <span className="text-sm font-semibold">
          {lang === 'id' ? 'Memuat halaman reservasi...' : 'Loading booking page...'}
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 selection:bg-zinc-900 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-zinc-200/90 bg-white sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <span className="text-2xl">💈</span>
              <span className="font-extrabold tracking-tight text-lg sm:text-xl text-zinc-950 group-hover:text-zinc-700 transition-colors">
                Gentlemen Barbershop
              </span>
            </Link>
            <span className="text-zinc-300 hidden sm:inline">/</span>
            <span className="text-xs sm:text-sm font-bold px-3 py-1 rounded-full bg-zinc-100 text-zinc-800 whitespace-nowrap hidden sm:inline-block">
              {t('booking.portal_badge')}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <LanguageToggle />

            {customer && (
              <div className="hidden md:flex flex-col text-right max-w-[180px]">
                <span className="text-sm font-bold text-zinc-950 truncate">{customer.nama}</span>
                <span className="text-xs text-zinc-500 font-mono truncate">{customer.email}</span>
              </div>
            )}

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs sm:text-sm font-bold transition-all shadow-xs whitespace-nowrap"
            >
              <LogOut className="w-4 h-4 text-zinc-500" />
              <span>{loggingOut ? '...' : t('booking.logout')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-6 py-10 sm:py-12">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            {t('booking.page_title')}
          </h1>
          <p className="text-base sm:text-lg text-zinc-600 mt-2 leading-relaxed">
            {t('booking.page_subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Booking Form (Left Column - 7 cols) */}
          <div className="lg:col-span-7 bg-white border border-zinc-200/90 rounded-2xl p-7 sm:p-9 shadow-sm">
            <div className="flex items-center justify-between pb-5 mb-8 border-b border-zinc-200">
              <div className="flex items-center gap-3">
                <Scissors className="w-5 h-5 text-zinc-950" />
                <h2 className="text-lg font-bold text-zinc-950">{t('booking.form_title')}</h2>
              </div>
              <span className="text-xs font-mono font-semibold text-zinc-500 bg-zinc-100 px-2.5 py-1 rounded-md">
                {t('booking.step_badge')}
              </span>
            </div>

            {formError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
                <span className="font-semibold">{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
                <span className="font-semibold">{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-6 text-sm">
              {/* 1. Pilih Layanan */}
              <div>
                <label className="block text-zinc-900 font-bold mb-3 text-base">
                  {t('booking.step1')}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {layanans.map((layanan) => {
                    const isSelected = Number(selectedLayananId) === layanan.id;
                    return (
                      <button
                        type="button"
                        key={layanan.id}
                        onClick={() => setSelectedLayananId(layanan.id)}
                        className={`p-4 text-left rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'border-zinc-950 bg-zinc-950 text-white shadow-md ring-2 ring-zinc-950'
                            : 'border-zinc-200 bg-white hover:border-zinc-400 text-zinc-900 shadow-xs'
                        }`}
                      >
                        <span className="font-bold text-base">{layanan.nama}</span>
                        <span
                          className={`text-sm font-mono font-semibold ${
                            isSelected ? 'text-zinc-300' : 'text-zinc-600'
                          }`}
                        >
                          {formatRupiah(layanan.harga)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Pilih Kapster */}
              <div>
                <label className="block text-zinc-900 font-bold mb-3 text-base">
                  {t('booking.step2')}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {barbers.map((barber) => {
                    const isSelected = Number(selectedBarberId) === barber.id;
                    return (
                      <button
                        type="button"
                        key={barber.id}
                        onClick={() => setSelectedBarberId(barber.id)}
                        className={`p-4 text-left rounded-xl border transition-all flex flex-col justify-between gap-1.5 ${
                          isSelected
                            ? 'border-zinc-950 bg-zinc-950 text-white shadow-md ring-2 ring-zinc-950'
                            : 'border-zinc-200 bg-white hover:border-zinc-400 text-zinc-900 shadow-xs'
                        }`}
                      >
                        <span className="font-bold text-base">{barber.nama}</span>
                        <span className={`text-xs ${isSelected ? 'text-zinc-300' : 'text-zinc-500'}`}>
                          {barber.pengalaman}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Tanggal Booking */}
              <div>
                <label className="block text-zinc-900 font-bold mb-2 text-base">
                  {t('booking.step3')}
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 text-base font-medium shadow-xs"
                />
              </div>

              {/* 4. Jam Kedatangan */}
              <div>
                <label className="block text-zinc-900 font-bold mb-3 text-base">
                  {t('booking.step4')}
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const isSelected = jam === slot;
                    return (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setJam(slot)}
                        className={`py-3 px-1 text-center rounded-xl border text-sm font-mono font-bold transition-all ${
                          isSelected
                            ? 'border-zinc-950 bg-zinc-950 text-white shadow-sm ring-2 ring-zinc-950'
                            : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Catatan Tambahan */}
              <div>
                <label className="block text-zinc-900 font-bold mb-2 text-base">
                  {t('booking.step5')}
                </label>
                <textarea
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder={t('booking.step5_placeholder')}
                  className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 text-sm leading-relaxed resize-none shadow-xs"
                />
              </div>

              {/* Order Preview Summary */}
              <div className="p-5 sm:p-6 rounded-2xl bg-zinc-50 border border-zinc-200 text-sm space-y-3">
                <div className="font-bold text-zinc-950 flex items-center gap-2 mb-3 text-base">
                  <Sparkles className="w-4 h-4 text-zinc-950" />
                  <span>{t('booking.summary_title')}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-zinc-600 pb-2.5 border-b border-zinc-200/70">
                  <span className="font-medium shrink-0">{t('booking.summary_service')}</span>
                  <span className="font-bold text-zinc-950 sm:text-right break-words">
                    {selectedLayanan?.nama || '-'} (
                    {selectedLayanan ? formatRupiah(selectedLayanan.harga) : '-'})
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-zinc-600 pb-2.5 border-b border-zinc-200/70">
                  <span className="font-medium shrink-0">{t('booking.summary_barber')}</span>
                  <span className="font-bold text-zinc-950 sm:text-right">
                    {selectedBarber?.nama || '-'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-zinc-600">
                  <span className="font-medium shrink-0">{t('booking.summary_schedule')}</span>
                  <span className="font-bold text-zinc-950 font-mono sm:text-right">
                    {tanggal || '-'} {jam ? `@ ${jam} WIB` : ''}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 px-6 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-base font-bold tracking-wide transition-all disabled:opacity-50 flex items-center justify-center gap-2.5 shadow-md"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-zinc-400" />
                    <span>Mengirimkan Reservasi...</span>
                  </>
                ) : (
                  <>
                    <CalendarCheck className="w-5 h-5" />
                    <span>{t('booking.submit_btn')}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Booking History & Status (Right Column - 5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-zinc-200/90 rounded-2xl p-7 shadow-sm">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-200">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-zinc-950" />
                  <h2 className="text-base sm:text-lg font-bold text-zinc-950">
                    {t('booking.history_title')}
                  </h2>
                </div>
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-zinc-100 text-zinc-700">
                  {bookings.length} Total
                </span>
              </div>

              {bookings.length === 0 ? (
                <div className="py-14 text-center text-zinc-400 text-sm">
                  <Calendar className="w-10 h-10 mx-auto mb-3 text-zinc-300 stroke-[1.5]" />
                  <p className="font-bold text-zinc-700 text-base">{t('booking.empty_history')}</p>
                  <p className="text-xs sm:text-sm text-zinc-500 mt-1">{t('booking.empty_desc')}</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[620px] overflow-y-auto pr-1">
                  {bookings.map((booking) => {
                    let badgeClass = 'bg-amber-50 text-amber-800 border-amber-300 font-bold';
                    if (booking.status === 'Dikonfirmasi') {
                      badgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold';
                    } else if (booking.status === 'Selesai') {
                      badgeClass = 'bg-zinc-100 text-zinc-800 border-zinc-300 font-bold';
                    } else if (booking.status === 'Dibatalkan') {
                      badgeClass = 'bg-red-50 text-red-800 border-red-300 font-bold';
                    }

                    const isBusy = busyBookingId === booking.id;

                    return (
                      <div
                        key={booking.id}
                        className="p-5 rounded-2xl border border-zinc-200 bg-white hover:border-zinc-300 transition-all text-sm space-y-3 shadow-xs"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-sm font-bold text-zinc-950">
                            {booking.kode_booking}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full border text-xs whitespace-nowrap ${badgeClass}`}
                          >
                            {booking.status}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-zinc-100 space-y-2 text-zinc-600">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1.5 border-b border-zinc-100">
                            <span className="font-medium shrink-0">Layanan:</span>
                            <span className="font-bold text-zinc-950 sm:text-right break-words">
                              {booking.layanan?.nama} ({formatRupiah(booking.layanan?.harga || 0)})
                            </span>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1.5 border-b border-zinc-100">
                            <span className="font-medium shrink-0">Kapster:</span>
                            <span className="font-bold text-zinc-950 sm:text-right">
                              {booking.barber?.nama}
                            </span>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                            <span className="font-medium shrink-0">Jadwal:</span>
                            <span className="font-mono text-zinc-950 font-bold sm:text-right">
                              {booking.tanggal} @ {booking.jam} WIB
                            </span>
                          </div>
                          {booking.catatan && (
                            <div className="pt-2 text-xs text-zinc-600 italic bg-zinc-50 p-2.5 rounded-lg border border-zinc-100 break-words">
                              &ldquo;{booking.catatan}&rdquo;
                            </div>
                          )}
                        </div>

                        {/* Customer CRUD Actions */}
                        <div className="pt-3 border-t border-zinc-100 flex items-center justify-end gap-2">
                          {booking.status === 'Menunggu Konfirmasi' && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => openEditModal(booking)}
                                className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-zinc-800 text-xs font-bold inline-flex items-center gap-1"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>{lang === 'id' ? 'Ubah' : 'Edit'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleCancelBooking(booking.id)}
                                className="px-3 py-1.5 rounded-lg border border-amber-300 text-amber-800 hover:bg-amber-50 text-xs font-bold"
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
                              className="px-3 py-1.5 rounded-lg text-zinc-500 hover:text-red-600 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{lang === 'id' ? 'Hapus' : 'Remove'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quick Tips Box */}
            <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50/70 text-sm text-zinc-600 space-y-2">
              <div className="font-bold text-zinc-900 text-sm">{t('booking.note_title')}</div>
              <p className="text-xs sm:text-sm leading-relaxed">{t('booking.note_desc')}</p>
            </div>
          </div>
        </div>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    {lang === 'id' ? 'Tanggal' : 'Date'}
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={editTanggal}
                    onChange={(e) => setEditTanggal(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">
                    {lang === 'id' ? 'Jam Kedatangan' : 'Time Slot'}
                  </label>
                  <select
                    value={editJam}
                    onChange={(e) => setEditJam(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl bg-white font-mono focus:outline-none focus:border-zinc-950"
                  >
                    {TIME_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s} WIB
                      </option>
                    ))}
                  </select>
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
                  disabled={savingEdit}
                  className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-bold disabled:opacity-50"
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
