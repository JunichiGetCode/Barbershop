'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import CustomerHeader, { CustomerHeaderInfo } from '@/components/CustomerHeader';
import {
  Scissors,
  AlertCircle,
  Loader2,
  CalendarCheck,
  Sparkles,
  History,
  ArrowRight,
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

  const [customer, setCustomer] = useState<CustomerHeaderInfo | null>(null);
  const [layanans, setLayanans] = useState<Layanan[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [bookingCount, setBookingCount] = useState(0);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [selectedLayananId, setSelectedLayananId] = useState<number | ''>('');
  const [selectedBarberId, setSelectedBarberId] = useState<number | ''>('');
  const [tanggal, setTanggal] = useState('');
  const [jam, setJam] = useState('');
  const [catatan, setCatatan] = useState('');
  const [formError, setFormError] = useState('');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [checkingSlots, setCheckingSlots] = useState(false);

  // Cek slot jam yang sudah dipesan tiap kali kapster atau tanggal berubah
  useEffect(() => {
    if (!selectedBarberId || !tanggal) {
      setBookedSlots([]);
      return;
    }

    let cancelled = false;
    async function fetchSlots() {
      setCheckingSlots(true);
      try {
        const res = await fetch(
          `/api/customer/options?barberId=${selectedBarberId}&tanggal=${encodeURIComponent(tanggal)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.bookedSlots)) {
          setBookedSlots(data.bookedSlots);
          setJam((prevJam) => (data.bookedSlots.includes(prevJam) ? '' : prevJam));
        }
      } catch {
        // ignore network error
      } finally {
        if (!cancelled) setCheckingSlots(false);
      }
    }

    fetchSlots();
    return () => {
      cancelled = true;
    };
  }, [selectedBarberId, tanggal]);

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

        const [meData, optionsData, bookingsData] = await Promise.all([
          meRes.json(),
          optionsRes.json(),
          bookingsRes.json(),
        ]);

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
        if (Array.isArray(bookingsData.bookings)) {
          setBookingCount(bookingsData.bookings.length);
        }
      } catch (err) {
        console.error('Failed to load customer booking data', err);
      } finally {
        setLoadingInitial(false);
      }
    }

    loadData();
  }, [router]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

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

      // Langsung masuk ke halaman riwayat pesanan setelah booking berhasil
      router.push(`/customer/riwayat?booked=${encodeURIComponent(data.booking.kode_booking)}`);
    } catch {
      setFormError(
        lang === 'id'
          ? 'Terjadi kendala jaringan saat membuat booking.'
          : 'Network error occurred while submitting booking.'
      );
      setSubmitting(false);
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
      <CustomerHeader customer={customer} bookingCount={bookingCount} />

      <main className="max-w-4xl mx-auto px-6 py-10 sm:py-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
              {t('booking.page_title')}
            </h1>
            <p className="text-base sm:text-lg text-zinc-600 mt-2 leading-relaxed">
              {t('booking.page_subtitle')}
            </p>
          </div>

          <Link
            href="/customer/riwayat"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-sm font-semibold transition-all shadow-xs shrink-0 self-start sm:self-center"
          >
            <History className="w-4 h-4 text-zinc-600" />
            <span>
              {lang === 'id' ? 'Lihat Riwayat Pesanan' : 'View Order History'}
              {bookingCount > 0 ? ` (${bookingCount})` : ''}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
          </Link>
        </div>

        {/* Focused Booking Form Card */}
        <div className="bg-white border border-zinc-200/90 rounded-2xl p-7 sm:p-9 shadow-sm">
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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

            {/* 3. Tanggal & 4. Jam Kedatangan */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5">
                <label className="block text-zinc-900 font-bold mb-3 text-base">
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

              <div className="lg:col-span-7">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <label className="block text-zinc-900 font-bold text-base">
                    {t('booking.step4')}
                  </label>
                  {checkingSlots && (
                    <span className="text-xs text-zinc-400 font-medium inline-flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {lang === 'id' ? 'Cek slot...' : 'Checking...'}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const isBooked = bookedSlots.includes(slot);
                    const isSelected = jam === slot && !isBooked;
                    return (
                      <button
                        type="button"
                        key={slot}
                        disabled={isBooked}
                        onClick={() => setJam(slot)}
                        className={`py-2.5 px-1 text-center rounded-xl border text-xs sm:text-sm font-mono font-bold transition-all ${
                          isBooked
                            ? 'border-zinc-200 bg-zinc-100 text-zinc-400 cursor-not-allowed line-through'
                            : isSelected
                            ? 'border-zinc-950 bg-zinc-950 text-white shadow-sm ring-2 ring-zinc-950'
                            : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-800'
                        }`}
                      >
                        <span className="block">{slot}</span>
                        {isBooked && (
                          <span className="block text-[10px] font-sans font-semibold no-underline text-zinc-400 mt-0.5">
                            {lang === 'id' ? 'Penuh' : 'Full'}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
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
                  <span>
                    {lang === 'id' ? 'Memproses & Membuka Riwayat...' : 'Submitting Booking...'}
                  </span>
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

        {/* Quick Tips Box */}
        <div className="p-5 rounded-2xl border border-zinc-200 bg-white text-sm text-zinc-600 space-y-1.5 shadow-xs">
          <div className="font-bold text-zinc-900 text-sm">{t('booking.note_title')}</div>
          <p className="text-xs sm:text-sm leading-relaxed">{t('booking.note_desc')}</p>
        </div>
      </main>
    </div>
  );
}
