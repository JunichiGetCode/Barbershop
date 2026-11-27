'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import LanguageToggle from '@/components/LanguageToggle';
import {
  ArrowRight,
  ShieldCheck,
  Scissors,
  Check,
  CalendarCheck,
  Sparkles,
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
  totalTransaksi: number;
  totalPelanggan: number;
  totalBooking: number;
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
  totalTransaksi,
  totalBooking,
  serverHost,
}: LandingContentProps) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-white text-zinc-900 selection:bg-zinc-900 selection:text-white">
      {/* Top Notification Bar */}
      <div className="border-b border-zinc-200/80 bg-zinc-50 px-4 sm:px-8 py-2.5 text-xs sm:text-sm font-mono text-zinc-600 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold">{t('demo.badge')}</span>
        </div>
        <div className="flex items-center gap-5 font-sans font-medium text-xs sm:text-sm">
          <Link
            href="/customer/booking"
            className="text-zinc-600 hover:text-zinc-950 transition-colors flex items-center gap-1.5"
          >
            <span>{t('demo.customer_booking')}</span>
            <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
          </Link>
          <span className="text-zinc-300">|</span>
          <Link
            href="/admin/login"
            className="text-zinc-600 hover:text-zinc-950 transition-colors flex items-center gap-1.5"
          >
            <span>{t('demo.admin_portal')}</span>
            <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
          </Link>
        </div>
      </div>

      {/* Navigation Header */}
      <header className="border-b border-zinc-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-2xl">💈</span>
            <span className="font-extrabold tracking-tight text-lg sm:text-xl text-zinc-950">
              Barbershop<span className="text-zinc-400 font-normal">.app</span>
            </span>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-sm sm:text-base font-semibold text-zinc-600">
            <a href="#layanan" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              {t('nav.services')}
            </a>
            <a href="#barber" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              {t('nav.barbers')}
            </a>
            <a href="#produk" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              {t('nav.products')}
            </a>
            <a href="#portals" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              {t('nav.portals')}
            </a>
            <a href="#arsitektur" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
              {t('nav.architecture')}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Language Switcher */}
            <LanguageToggle />

            <Link
              href="/customer/booking"
              className="hidden sm:inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-900 text-sm font-semibold transition-all shadow-xs whitespace-nowrap"
            >
              <CalendarCheck className="w-4 h-4 text-zinc-600" />
              <span>{t('nav.booking_btn')}</span>
            </Link>

            <Link
              href="/admin/login"
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition-all shadow-xs whitespace-nowrap"
            >
              <span>{t('nav.admin_btn')}</span>
              <ArrowRight className="w-4 h-4 text-zinc-400" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-20 sm:pt-28 sm:pb-28 border-b border-zinc-200/80">
        <div className="max-w-6xl mx-auto px-6 text-center sm:text-left">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-100 text-zinc-800 text-xs sm:text-sm font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5 text-zinc-950" />
              <span>{t('hero.badge')}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-950 leading-[1.15]">
              {t('hero.title')}
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-zinc-600 max-w-2xl leading-relaxed">
              {t('hero.desc')}
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <Link
                href="/customer/booking"
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-base font-bold transition-all shadow-md whitespace-nowrap"
              >
                <CalendarCheck className="w-5 h-5 text-zinc-300" />
                <span>{t('hero.btn_booking')}</span>
              </Link>

              <Link
                href="/admin/login"
                className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-xl border border-zinc-200 hover:border-zinc-300 bg-white text-zinc-900 text-base font-semibold transition-all shadow-xs whitespace-nowrap"
              >
                <ShieldCheck className="w-5 h-5 text-zinc-600" />
                <span>{t('hero.btn_admin')}</span>
              </Link>

              <a
                href="#layanan"
                className="inline-flex items-center justify-center px-5 sm:px-6 py-3.5 text-zinc-600 hover:text-zinc-950 text-base font-semibold transition-all whitespace-nowrap"
              >
                <span>{t('hero.btn_services')}</span>
              </a>
            </div>
          </div>

          {/* Key Facts / Metrics */}
          <div className="mt-16 pt-10 border-t border-zinc-200/80 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-left">
            <div className="min-w-0">
              <p className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-950 tracking-tight">
                {layanans.length}
              </p>
              <p className="text-xs sm:text-sm lg:text-base font-medium text-zinc-500 mt-1.5 break-words">
                {t('hero.stat_services')}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-950 tracking-tight">
                {barbers.length}
              </p>
              <p className="text-xs sm:text-sm lg:text-base font-medium text-zinc-500 mt-1.5 break-words">
                {t('hero.stat_barbers')}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-950 tracking-tight">
                {totalBooking}
              </p>
              <p className="text-xs sm:text-sm lg:text-base font-medium text-zinc-500 mt-1.5 break-words">
                {t('hero.stat_bookings')}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-950 tracking-tight">
                {totalTransaksi}
              </p>
              <p className="text-xs sm:text-sm lg:text-base font-medium text-zinc-500 mt-1.5 break-words">
                {t('hero.stat_transactions')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Portals Section */}
      <section id="portals" className="py-24 border-b border-zinc-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <span className="text-xs sm:text-sm font-mono text-zinc-500 uppercase tracking-wider font-bold">
              {t('portals.tag')}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 mt-2">
              {t('portals.title')}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 mt-3 leading-relaxed">
              {t('portals.desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Customer Portal Card */}
            <div className="p-8 sm:p-10 rounded-2xl border border-zinc-200 bg-zinc-50/60 hover:border-zinc-300 transition-all flex flex-col justify-between shadow-xs">
              <div>
                <div className="w-12 h-12 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-2xl mb-5 shadow-xs">
                  ✂️
                </div>
                <div className="inline-block px-3 py-1 rounded-full bg-zinc-200/70 text-zinc-800 text-xs font-mono font-semibold mb-3 break-all sm:break-normal">
                  /customer/login &bull; /customer/booking
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-zinc-950">
                  {t('portals.customer_title')}
                </h3>
                <p className="text-sm sm:text-base text-zinc-600 mt-2.5 leading-relaxed">
                  {t('portals.customer_desc')}
                </p>

                <ul className="mt-6 space-y-3 text-sm sm:text-base text-zinc-700">
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t('portals.c1')}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t('portals.c2')}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t('portals.c3')}</span>
                  </li>
                  <li className="flex items-center gap-3 font-medium text-zinc-900">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t('portals.c4')}</span>
                  </li>
                </ul>
              </div>

              <div className="mt-10 pt-6 border-t border-zinc-200 flex items-center justify-between gap-4 flex-wrap">
                <Link
                  href="/customer/login"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition-all shadow-xs whitespace-nowrap"
                >
                  <span>{t('portals.customer_btn')}</span>
                  <ArrowRight className="w-4 h-4 text-zinc-400" />
                </Link>
                <Link
                  href="/customer/register"
                  className="text-sm font-semibold text-zinc-600 hover:text-zinc-950 underline whitespace-nowrap"
                >
                  {t('portals.register_link')}
                </Link>
              </div>
            </div>

            {/* Admin Portal Card */}
            <div className="p-8 sm:p-10 rounded-2xl border border-zinc-200 bg-zinc-50/60 hover:border-zinc-300 transition-all flex flex-col justify-between shadow-xs">
              <div>
                <div className="w-12 h-12 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-2xl mb-5 shadow-xs">
                  💈
                </div>
                <div className="inline-block px-3 py-1 rounded-full bg-zinc-200/70 text-zinc-800 text-xs font-mono font-semibold mb-3 break-all sm:break-normal">
                  /admin/login &bull; /admin/dashboard
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-zinc-950">
                  {t('portals.admin_title')}
                </h3>
                <p className="text-sm sm:text-base text-zinc-600 mt-2.5 leading-relaxed">
                  {t('portals.admin_desc')}
                </p>

                <ul className="mt-6 space-y-3 text-sm sm:text-base text-zinc-700">
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t('portals.a1')}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t('portals.a2')}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t('portals.a3')}</span>
                  </li>
                  <li className="flex items-center gap-3 font-medium text-zinc-900">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>{t('portals.a4')}</span>
                  </li>
                </ul>
              </div>

              <div className="mt-10 pt-6 border-t border-zinc-200 flex items-center justify-between gap-4 flex-wrap">
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-semibold transition-all shadow-xs whitespace-nowrap"
                >
                  <span>{t('portals.admin_btn')}</span>
                  <ArrowRight className="w-4 h-4 text-zinc-400" />
                </Link>
                <span className="text-sm font-mono text-zinc-500 font-medium whitespace-nowrap">admin@admin.com</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="layanan" className="py-24 border-b border-zinc-200/80 bg-zinc-50/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <span className="text-xs sm:text-sm font-mono text-zinc-500 uppercase tracking-wider font-bold">
              {t('services.tag')}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 mt-2">
              {t('services.title')}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 mt-3 leading-relaxed">
              {t('services.desc')}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 divide-y divide-zinc-100 max-w-4xl shadow-sm overflow-hidden">
            {layanans.map((item, index) => (
              <div
                key={item.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50 transition-colors"
              >
                <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
                  <span className="font-mono text-sm sm:text-base text-zinc-400 font-bold w-6 shrink-0 pt-0.5 sm:pt-0">
                    0{index + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-bold text-base sm:text-lg text-zinc-950 break-words">{item.nama}</h3>
                    <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                      {t('services.included')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-zinc-100">
                  <span className="font-mono font-bold text-base sm:text-lg text-zinc-950 whitespace-nowrap">
                    {formatRupiah(item.harga)}
                  </span>
                  <Link
                    href="/customer/booking"
                    className="inline-flex px-4 py-2 text-xs sm:text-sm rounded-xl border border-zinc-200 hover:border-zinc-900 transition-colors font-semibold text-zinc-800 hover:text-zinc-950 whitespace-nowrap"
                  >
                    {t('services.book_now')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Barbers Section */}
      <section id="barber" className="py-24 border-b border-zinc-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <span className="text-xs sm:text-sm font-mono text-zinc-500 uppercase tracking-wider font-bold">
              {t('barbers.tag')}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 mt-2">
              {t('barbers.title')}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 mt-3 leading-relaxed">
              {t('barbers.desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {barbers.map((b) => (
              <div
                key={b.id}
                className="p-7 sm:p-8 rounded-2xl border border-zinc-200 bg-zinc-50/50 hover:border-zinc-300 transition-all flex flex-col justify-between shadow-xs"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-zinc-950 text-white flex items-center justify-center font-bold text-lg mb-5 shadow-xs">
                    {b.nama.charAt(0)}
                  </div>
                  <h3 className="font-bold text-zinc-950 text-lg sm:text-xl">{b.nama}</h3>
                  <p className="text-sm font-medium text-zinc-500 mt-1">{b.pengalaman}</p>
                </div>
                <div className="mt-8 pt-5 border-t border-zinc-200 flex items-center justify-between text-sm text-zinc-600">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    {t('barbers.available')}
                  </span>
                  <Link
                    href="/customer/booking"
                    className="text-zinc-950 font-bold hover:underline"
                  >
                    {t('barbers.pick')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="produk" className="py-24 border-b border-zinc-200/80 bg-zinc-50/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <span className="text-xs sm:text-sm font-mono text-zinc-500 uppercase tracking-wider font-bold">
              {t('products.tag')}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 mt-2">
              {t('products.title')}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 mt-3 leading-relaxed">
              {t('products.desc')}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm max-w-4xl">
            <div className="divide-y divide-zinc-100">
              {produks.map((p) => (
                <div
                  key={p.id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-50/50 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 shrink-0" />
                    <div className="min-w-0">
                      <span className="font-bold text-zinc-950 text-base sm:text-lg block truncate">
                        {p.nama_produk}
                      </span>
                      <span className="text-zinc-500 font-mono text-xs sm:text-sm mt-0.5 block">
                        {t('products.stock')}: {p.stok} unit
                      </span>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-zinc-950 text-base sm:text-lg shrink-0 whitespace-nowrap">
                    {formatRupiah(p.harga)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Technical Architecture */}
      <section id="arsitektur" className="py-24 border-b border-zinc-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <span className="text-xs sm:text-sm font-mono text-zinc-500 uppercase tracking-wider font-bold">
              {t('arch.tag')}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 mt-2">
              {t('arch.title')}
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 mt-3 leading-relaxed">
              {t('arch.desc')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="p-7 sm:p-8 rounded-2xl bg-zinc-50/70 border border-zinc-200 shadow-xs">
              <span className="font-mono text-xs font-bold text-zinc-500 block mb-3">
                FRONTEND &bull; NEXT.JS 15
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-zinc-950">
                {t('arch.fe_title')}
              </h3>
              <p className="text-sm sm:text-base text-zinc-600 mt-2.5 leading-relaxed">
                {t('arch.fe_desc')}
              </p>
            </div>

            <div className="p-7 sm:p-8 rounded-2xl bg-zinc-50/70 border border-zinc-200 shadow-xs">
              <span className="font-mono text-xs font-bold text-zinc-500 block mb-3">
                BACKEND &bull; NODE.JS
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-zinc-950">
                {t('arch.be_title')}
              </h3>
              <p className="text-sm sm:text-base text-zinc-600 mt-2.5 leading-relaxed">
                {t('arch.be_desc')}
              </p>
            </div>

            <div className="p-7 sm:p-8 rounded-2xl bg-zinc-50/70 border border-zinc-200 shadow-xs">
              <span className="font-mono text-xs font-bold text-zinc-500 block mb-3">
                DATABASE &bull; SQLITE
              </span>
              <h3 className="text-lg sm:text-xl font-bold text-zinc-950">
                {t('arch.db_title')}
              </h3>
              <p className="text-sm sm:text-base text-zinc-600 mt-2.5 leading-relaxed">
                {t('arch.db_desc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 text-sm text-zinc-500 bg-zinc-50 border-t border-zinc-200/80">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <p className="font-medium">
              &copy; {new Date().getFullYear()} Barbershop.app &bull; {t('footer.rights')}
            </p>
            <div className="flex items-center gap-4 sm:gap-6 font-semibold flex-wrap justify-center sm:justify-end">
              <Link href="/customer/login" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
                {t('footer.customer_login')}
              </Link>
              <Link href="/customer/booking" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
                {t('footer.customer_booking')}
              </Link>
              <Link href="/admin/login" className="hover:text-zinc-950 transition-colors whitespace-nowrap">
                {t('footer.admin_portal')}
              </Link>
            </div>
          </div>

          {/* Cloud Server Hostname Indicator for Load Balancer */}
          <div className="mt-8 pt-6 border-t border-zinc-200/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-zinc-500">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Served from: <strong className="text-zinc-950 font-bold bg-zinc-100 px-2.5 py-1 rounded-md border border-zinc-200">{serverHost || 'cloud-ws01'}</strong></span>
            </div>
            <div className="text-zinc-400">
              Azure Load Balancer Active &bull; Port 80 (HTTP)
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
