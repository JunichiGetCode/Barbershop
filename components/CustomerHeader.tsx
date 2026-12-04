'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { useNotification } from '@/components/NotificationProvider';
import LanguageToggle from '@/components/LanguageToggle';
import { CalendarCheck, History, LogOut } from 'lucide-react';

export interface CustomerHeaderInfo {
  id: number;
  nama: string;
  email: string;
  no_hp: string;
}

interface CustomerHeaderProps {
  customer: CustomerHeaderInfo | null;
  bookingCount?: number;
}

export default function CustomerHeader({ customer, bookingCount }: CustomerHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { confirm, notifySuccess, notifyError } = useNotification();
  const [loggingOut, setLoggingOut] = useState(false);

  const isBooking = pathname === '/customer/booking';
  const isHistory = pathname === '/customer/riwayat';

  const handleLogout = async () => {
    const agreed = await confirm({
      title: lang === 'id' ? 'Keluar dari Akun Anda?' : 'Sign Out of Your Account?',
      description:
        lang === 'id'
          ? 'Anda dapat masuk kembali kapan saja untuk memantau riwayat reservasi atau membuat jadwal cukur baru.'
          : 'You can sign back in anytime to view your booking history or schedule a new appointment.',
      confirmLabel: lang === 'id' ? 'Ya, Keluar' : 'Yes, Sign Out',
      cancelLabel: lang === 'id' ? 'Batal' : 'Cancel',
      variant: 'danger',
      icon: 'logout',
    });
    if (!agreed) return;

    setLoggingOut(true);
    try {
      const res = await fetch('/api/customer/auth/logout', { method: 'POST' });
      if (!res.ok) {
        throw new Error('Logout failed');
      }
      notifySuccess(
        lang === 'id' ? 'Berhasil Keluar' : 'Signed Out Successfully',
        lang === 'id'
          ? 'Anda telah keluar dari akun Gentlemen Barbershop. Terima kasih!'
          : 'You have been signed out of Gentlemen Barbershop.'
      );
      router.push('/customer/login');
      router.refresh();
    } catch {
      notifyError(
        lang === 'id' ? 'Gagal Keluar' : 'Sign Out Failed',
        lang === 'id'
          ? 'Terjadi kendala saat keluar akun. Silakan coba lagi.'
          : 'Unable to sign out right now. Please try again.'
      );
      setLoggingOut(false);
    }
  };

  return (
    <header className="border-b border-zinc-200/90 bg-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-4 lg:gap-6 min-w-0">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0">
            <span className="text-xl sm:text-2xl shrink-0">💈</span>
            <span className="font-extrabold tracking-tight text-sm sm:text-xl text-zinc-950 group-hover:text-zinc-700 transition-colors truncate">
              Gentlemen Barbershop
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1.5 bg-zinc-100/80 p-1 rounded-xl border border-zinc-200/70 shrink-0">
            <Link
              href="/customer/booking"
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                isBooking
                  ? 'bg-white text-zinc-950 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{lang === 'id' ? 'Booking Baru' : 'New Booking'}</span>
            </Link>

            <Link
              href="/customer/riwayat"
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
                isHistory
                  ? 'bg-white text-zinc-950 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <History className="w-4 h-4" />
              <span>{lang === 'id' ? 'Riwayat Pesanan' : 'My Orders'}</span>
              {typeof bookingCount === 'number' && bookingCount > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] font-mono font-bold rounded-full bg-zinc-950 text-white leading-none">
                  {bookingCount}
                </span>
              )}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-5 shrink-0">
          <LanguageToggle />

          {customer && (
            <div className="hidden lg:flex flex-col text-right max-w-[180px]">
              <span className="text-sm font-bold text-zinc-950 truncate">{customer.nama}</span>
              <span className="text-xs text-zinc-500 font-mono truncate">{customer.email}</span>
            </div>
          )}

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-800 text-xs sm:text-sm font-bold transition-all shadow-xs whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 text-zinc-500" />
            <span>{loggingOut ? '...' : t('booking.logout')}</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden border-t border-zinc-100 bg-zinc-50/80 px-4 sm:px-6 py-2.5 flex items-center gap-2">
        <Link
          href="/customer/booking"
          className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            isBooking
              ? 'bg-zinc-950 text-white shadow-xs'
              : 'bg-white border border-zinc-200 text-zinc-700'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>{lang === 'id' ? 'Booking Baru' : 'New Booking'}</span>
        </Link>

        <Link
          href="/customer/riwayat"
          className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            isHistory
              ? 'bg-zinc-950 text-white shadow-xs'
              : 'bg-white border border-zinc-200 text-zinc-700'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>{lang === 'id' ? 'Riwayat Pesanan' : 'My Orders'}</span>
          {typeof bookingCount === 'number' && bookingCount > 0 && (
            <span
              className={`px-1.5 py-0.5 text-[10px] font-mono rounded-full leading-none ${
                isHistory ? 'bg-white text-zinc-950' : 'bg-zinc-950 text-white'
              }`}
            >
              {bookingCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
