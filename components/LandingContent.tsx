'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import LanguageToggle from '@/components/LanguageToggle';
import { BARBERSHOP_WA_DISPLAY, buildBarbershopContactUrl } from '@/lib/whatsapp';
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  History,
  LogIn,
  Menu,
  MessageCircle,
  UserPlus,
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

interface Produk {
  id: number;
  nama_produk: string;
  harga: number;
  stok: number;
}

interface LandingContentProps {
  layanans: Layanan[];
  barbers: Barber[];
  produks: Produk[];
  customerName?: string | null;
  serverHost?: string;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function LandingContent({
  layanans,
  barbers,
  produks,
  customerName,
  serverHost,
}: LandingContentProps) {
  const { lang } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-zinc-900 selection:bg-zinc-900 selection:text-white overflow-x-hidden">
      {/* Navigation Header */}
      <header className="border-b border-zinc-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="text-xl sm:text-2xl shrink-0">💈</span>
            <div className="min-w-0">
              <span className="font-extrabold tracking-tight text-base sm:text-xl text-zinc-950 truncate block leading-tight">
                Gentlemen Barbershop
              </span>
              {serverHost && (
                <span className="block text-[10px] sm:text-[11px] font-mono font-medium text-zinc-500 tracking-wide truncate leading-tight mt-0.5">
                  {serverHost}
                </span>
              )}
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-8 text-sm sm:text-base font-semibold text-zinc-600">
            <a href="#layanan" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              {lang === 'id' ? 'Layanan & Harga' : 'Services & Pricing'}
            </a>
            <a href="#barber" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              {lang === 'id' ? 'Tim Kapster' : 'Our Barbers'}
            </a>
            <a href="#produk" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              {lang === 'id' ? 'Produk Grooming' : 'Products'}
            </a>
            <a href="#cara-booking" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              {lang === 'id' ? 'Cara Booking' : 'How to Book'}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageToggle />

            {customerName ? (
              <div className="hidden sm:flex items-center gap-2 sm:gap-3">
                <Link
                  href="/customer/riwayat"
                  className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-900 text-sm font-semibold transition-all shadow-xs whitespace-nowrap"
                >
                  <History className="w-4 h-4 text-zinc-600" />
                  <span>{lang === 'id' ? 'Riwayat Pesanan' : 'My Orders'}</span>
                </Link>
                <Link
                  href="/customer/booking"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition-all shadow-xs whitespace-nowrap"
                >
                  <CalendarCheck className="w-4 h-4 text-zinc-300" />
                  <span>{lang === 'id' ? 'Booking' : 'Book'}</span>
                </Link>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 sm:gap-3">
                <Link
                  href="/customer/login"
                  className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-900 text-sm font-semibold transition-all shadow-xs whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 text-zinc-600" />
                  <span>{lang === 'id' ? 'Masuk' : 'Sign In'}</span>
                </Link>

                <Link
                  href="/customer/register"
                  className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition-all shadow-xs whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4 text-zinc-300" />
                  <span>{lang === 'id' ? 'Daftar' : 'Register'}</span>
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-zinc-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-zinc-200 bg-white px-4 sm:px-6 py-4 space-y-3 shadow-sm">
            <nav className="grid grid-cols-2 gap-2 text-sm font-semibold text-zinc-700">
              <a
                href="#layanan"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
              >
                {lang === 'id' ? 'Layanan & Harga' : 'Services & Pricing'}
              </a>
              <a
                href="#barber"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
              >
                {lang === 'id' ? 'Tim Kapster' : 'Our Barbers'}
              </a>
              <a
                href="#produk"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
              >
                {lang === 'id' ? 'Produk Grooming' : 'Products'}
              </a>
              <a
                href="#cara-booking"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
              >
                {lang === 'id' ? 'Cara Booking' : 'How to Book'}
              </a>
            </nav>

            <div className="sm:hidden pt-3 border-t border-zinc-100 grid grid-cols-2 gap-2.5">
              {customerName ? (
                <>
                  <Link
                    href="/customer/riwayat"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 text-sm font-semibold"
                  >
                    <History className="w-4 h-4 text-zinc-600" />
                    <span>{lang === 'id' ? 'Riwayat' : 'My Orders'}</span>
                  </Link>
                  <Link
                    href="/customer/booking"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-zinc-950 text-white text-sm font-semibold"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    <span>{lang === 'id' ? 'Booking' : 'Book'}</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/customer/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-900 text-sm font-semibold"
                  >
                    <LogIn className="w-4 h-4 text-zinc-600" />
                    <span>{lang === 'id' ? 'Masuk' : 'Sign In'}</span>
                  </Link>
                  <Link
                    href="/customer/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-zinc-950 text-white text-sm font-semibold"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{lang === 'id' ? 'Daftar' : 'Register'}</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-16 pb-20 sm:pt-24 sm:pb-24 border-b border-zinc-200/80">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-100 text-zinc-800 text-xs sm:text-sm font-semibold mb-6">
              <Clock className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                {lang === 'id'
                  ? 'Buka Setiap Hari • 09:00 – 21:00 WIB'
                  : 'Open Daily • 09:00 AM – 09:00 PM'}
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-950 leading-[1.15]">
              {lang === 'id'
                ? 'Potong rambut rapi, tepat waktu, tanpa antre lama.'
                : 'Sharp haircuts, right on time, without the wait.'}
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-zinc-600 max-w-2xl leading-relaxed">
              {lang === 'id'
                ? 'Nikmati perawatan rambut pria terbaik bersama kapster berpengalaman. Pilih layanan, tentukan kapster favorit, dan reservasi jadwal kedatangan Anda secara online.'
                : 'Experience classic and modern gentlemen grooming with experienced barbers. Choose your service, pick your barber, and book your arrival time online.'}
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <Link
                href="/customer/booking"
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-base font-bold transition-all shadow-md whitespace-nowrap"
              >
                <CalendarCheck className="w-5 h-5 text-zinc-300" />
                <span>{lang === 'id' ? 'Booking Jadwal Sekarang' : 'Book Appointment Now'}</span>
              </Link>

              {customerName ? (
                <Link
                  href="/customer/riwayat"
                  className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-xl border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-900 text-base font-semibold transition-all shadow-xs whitespace-nowrap"
                >
                  <History className="w-5 h-5 text-zinc-600" />
                  <span>{lang === 'id' ? 'Riwayat Pesanan Saya' : 'My Order History'}</span>
                </Link>
              ) : (
                <Link
                  href="/customer/register"
                  className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-xl border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-900 text-base font-semibold transition-all shadow-xs whitespace-nowrap"
                >
                  <UserPlus className="w-5 h-5 text-zinc-600" />
                  <span>{lang === 'id' ? 'Daftar Akun Pelanggan' : 'Create Customer Account'}</span>
                </Link>
              )}

              <a
                href="#layanan"
                className="inline-flex items-center justify-center gap-1.5 px-5 sm:px-6 py-3.5 text-zinc-600 hover:text-zinc-950 text-base font-semibold transition-all whitespace-nowrap"
              >
                <span>{lang === 'id' ? 'Lihat Daftar Harga' : 'View Price List'}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Key Store Highlights */}
          <div className="mt-16 pt-10 border-t border-zinc-200/80 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-left">
            <div className="min-w-0">
              <p className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
                {layanans.length}
              </p>
              <p className="text-xs sm:text-sm font-medium text-zinc-500 mt-1.5">
                {lang === 'id' ? 'Pilihan Paket Layanan' : 'Grooming Packages'}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
                {barbers.length}
              </p>
              <p className="text-xs sm:text-sm font-medium text-zinc-500 mt-1.5">
                {lang === 'id' ? 'Kapster Berpengalaman' : 'Master Barbers'}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
                {produks.length}
              </p>
              <p className="text-xs sm:text-sm font-medium text-zinc-500 mt-1.5">
                {lang === 'id' ? 'Produk Perawatan Pria' : 'Styling Products'}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight">
                09–21
              </p>
              <p className="text-xs sm:text-sm font-medium text-zinc-500 mt-1.5">
                {lang === 'id' ? 'Jam Operasional Setiap Hari' : 'Daily Opening Hours'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="layanan" className="py-20 sm:py-24 border-b border-zinc-200/80 bg-zinc-50/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <span className="text-xs sm:text-sm font-mono text-zinc-500 uppercase tracking-wider font-bold">
              {lang === 'id' ? 'DAFTAR LAYANAN & HARGA' : 'SERVICES & PRICING'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 mt-2">
              {lang === 'id'
                ? 'Pilihan Paket Potong & Perawatan Rambut'
                : 'Haircut & Grooming Menu'}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 mt-3 leading-relaxed">
              {lang === 'id'
                ? 'Seluruh layanan sudah termasuk konsultasi gaya rambut, pencucian rambut bersih, dan penataan pomade.'
                : 'Every package includes style consultation, refreshing hair wash, and signature pomade styling.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100 max-w-4xl shadow-sm overflow-hidden">
            {layanans.map((item, index) => (
              <div
                key={item.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
                  <span className="font-mono text-sm sm:text-base text-zinc-400 font-bold w-7 shrink-0 pt-0.5 sm:pt-0">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-bold text-base sm:text-lg text-zinc-950 break-words">
                      {item.nama}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                      {lang === 'id'
                        ? 'Konsultasi model • Cuci rambut • Styling pomade'
                        : 'Style consultation • Hair wash • Pomade finish'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-zinc-100">
                  <span className="font-mono font-bold text-base sm:text-lg text-zinc-950 whitespace-nowrap">
                    {formatRupiah(item.harga)}
                  </span>
                  <Link
                    href={`/customer/booking?layanan=${item.id}`}
                    className="inline-flex px-4 py-2 text-xs sm:text-sm rounded-xl bg-zinc-950 hover:bg-zinc-800 transition-colors font-semibold text-white whitespace-nowrap"
                  >
                    {lang === 'id' ? 'Booking' : 'Book Slot'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Barbers Section */}
      <section id="barber" className="py-20 sm:py-24 border-b border-zinc-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <span className="text-xs sm:text-sm font-mono text-zinc-500 uppercase tracking-wider font-bold">
              {lang === 'id' ? 'TIM KAPSTER KAMI' : 'OUR BARBERS'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 mt-2">
              {lang === 'id' ? 'Kapster Ahli & Berpengalaman' : 'Experienced Master Barbers'}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 mt-3 leading-relaxed">
              {lang === 'id'
                ? 'Pilih langsung kapster langganan Anda saat melakukan reservasi jadwal potong rambut.'
                : 'Choose your preferred barber directly when scheduling your appointment.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {barbers.map((b) => (
              <div
                key={b.id}
                className="p-7 rounded-2xl border border-zinc-200 bg-zinc-50/50 hover:border-zinc-300 transition-all flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-zinc-950 text-white flex items-center justify-center font-bold text-lg mb-5 shadow-xs">
                    {b.nama.charAt(0)}
                  </div>
                  <h3 className="font-bold text-zinc-950 text-lg sm:text-xl">{b.nama}</h3>
                  <p className="text-sm font-medium text-zinc-500 mt-1">
                    {lang === 'id' ? `Pengalaman: ${b.pengalaman}` : `Experience: ${b.pengalaman}`}
                  </p>
                </div>
                <div className="mt-8 pt-5 border-t border-zinc-200 flex items-center justify-between gap-3 text-sm text-zinc-600">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    {lang === 'id' ? 'Tersedia' : 'Available'}
                  </span>
                  <Link
                    href={`/customer/booking?barber=${b.id}`}
                    className="text-zinc-950 font-bold hover:underline whitespace-nowrap"
                  >
                    {lang === 'id' ? 'Pilih Kapster →' : 'Book Barber →'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="produk" className="py-20 sm:py-24 border-b border-zinc-200/80 bg-zinc-50/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <span className="text-xs sm:text-sm font-mono text-zinc-500 uppercase tracking-wider font-bold">
              {lang === 'id' ? 'PRODUK PERAWATAN RAMBUT' : 'GROOMING PRODUCTS'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 mt-2">
              {lang === 'id'
                ? 'Produk Styling & Perawatan di Barbershop'
                : 'In-Store Hair Styling & Care Products'}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 mt-3 leading-relaxed">
              {lang === 'id'
                ? 'Tersedia untuk pembelian langsung di kasir barbershop kami dengan jaminan produk original.'
                : 'Available for purchase directly at our barbershop counter.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-4xl">
            {produks.map((p) => (
              <div
                key={p.id}
                className="p-6 rounded-2xl bg-white border border-zinc-200 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-zinc-950 text-base sm:text-lg">
                      {p.nama_produk}
                    </h3>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${
                        p.stok > 0
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {p.stok > 0
                        ? lang === 'id'
                          ? `Stok: ${p.stok}`
                          : `In Stock: ${p.stok}`
                        : lang === 'id'
                        ? 'Habis'
                        : 'Sold Out'}
                    </span>
                  </div>
                </div>
                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-xs text-zinc-500">
                    {lang === 'id' ? 'Tersedia di Gerai' : 'Available In-Store'}
                  </span>
                  <span className="font-mono font-extrabold text-zinc-950 text-base sm:text-lg">
                    {formatRupiah(p.harga)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to Book Section */}
      <section id="cara-booking" className="py-20 sm:py-24 border-b border-zinc-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <span className="text-xs sm:text-sm font-mono text-zinc-500 uppercase tracking-wider font-bold">
              {lang === 'id' ? 'PANDUAN RESERVASI' : 'HOW IT WORKS'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 mt-2">
              {lang === 'id'
                ? 'Cara Mudah Reservasi Potong Rambut'
                : 'Book Your Haircut in 3 Simple Steps'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-7 rounded-2xl bg-zinc-50/70 border border-zinc-200">
              <span className="font-mono text-xs font-bold text-zinc-500 block mb-3">01</span>
              <h3 className="text-lg font-bold text-zinc-950">
                {lang === 'id' ? 'Daftar atau Masuk Akun' : 'Sign Up or Sign In'}
              </h3>
              <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                {lang === 'id'
                  ? 'Buat akun pelanggan menggunakan nama lengkap, email, dan nomor WhatsApp aktif Anda.'
                  : 'Create your customer account using your full name, email, and active phone number.'}
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-zinc-50/70 border border-zinc-200">
              <span className="font-mono text-xs font-bold text-zinc-500 block mb-3">02</span>
              <h3 className="text-lg font-bold text-zinc-950">
                {lang === 'id' ? 'Pilih Layanan & Jadwal' : 'Select Service & Time'}
              </h3>
              <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                {lang === 'id'
                  ? 'Pilih paket layanan potong rambut, kapster favorit, tanggal kunjungan, dan jam kedatangan.'
                  : 'Pick your grooming package, preferred barber, appointment date, and arrival slot.'}
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-zinc-50/70 border border-zinc-200">
              <span className="font-mono text-xs font-bold text-zinc-500 block mb-3">03</span>
              <h3 className="text-lg font-bold text-zinc-950">
                {lang === 'id' ? 'Datang Tanpa Antre' : 'Arrive & Get Groomed'}
              </h3>
              <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                {lang === 'id'
                  ? 'Datang 5–10 menit sebelum jadwal dan tunjukkan kode booking Anda kepada kasir.'
                  : 'Arrive 5–10 minutes prior to your slot and present your booking code at the counter.'}
              </p>
            </div>
          </div>
          {/* Direct WhatsApp Assistance Card */}
          <div className="mt-10 p-6 sm:p-8 rounded-2xl border border-zinc-200 bg-zinc-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-zinc-950">
                {lang === 'id'
                  ? 'Butuh Bantuan atau Konsultasi Jadwal?'
                  : 'Need Help or Schedule Assistance?'}
              </h3>
              <p className="text-sm text-zinc-600 mt-1">
                {lang === 'id'
                  ? `Hubungi kasir Gentlemen Barbershop langsung via WhatsApp di ${BARBERSHOP_WA_DISPLAY}.`
                  : `Chat directly with Gentlemen Barbershop via WhatsApp at ${BARBERSHOP_WA_DISPLAY}.`}
              </p>
            </div>
            <a
              href={buildBarbershopContactUrl(lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors shadow-xs shrink-0 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{lang === 'id' ? 'Chat WhatsApp' : 'Chat on WhatsApp'}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 text-sm text-zinc-500 bg-zinc-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <div>
              <p className="font-bold text-zinc-900 text-base">💈 Gentlemen Barbershop</p>
              <p className="text-xs text-zinc-500 mt-1">
                &copy; {new Date().getFullYear()} Gentlemen Barbershop.{' '}
                {lang === 'id' ? 'Seluruh Hak Cipta Dilindungi.' : 'All Rights Reserved.'}
              </p>
              <a
                href={buildBarbershopContactUrl(lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 mt-2"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp: {BARBERSHOP_WA_DISPLAY}</span>
              </a>
            </div>
            <div className="flex items-center gap-5 font-semibold flex-wrap justify-center sm:justify-end">
              <a href="#layanan" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
                {lang === 'id' ? 'Layanan' : 'Services'}
              </a>
              <Link href="/customer/booking" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
                {lang === 'id' ? 'Booking Online' : 'Book Online'}
              </Link>
              <Link href="/customer/riwayat" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
                {lang === 'id' ? 'Riwayat Pesanan' : 'Order History'}
              </Link>
              <Link href="/customer/login" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
                {lang === 'id' ? 'Masuk' : 'Sign In'}
              </Link>
              <Link href="/customer/register" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
                {lang === 'id' ? 'Daftar' : 'Register'}
              </Link>
            </div>
          </div>

          {serverHost && (
            <div className="mt-6 pt-5 border-t border-zinc-200/70 flex items-center justify-center sm:justify-between text-xs font-mono text-zinc-400">
              <span>Served from: {serverHost}</span>
              <span className="hidden sm:inline">Gentlemen Barbershop Online System</span>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
