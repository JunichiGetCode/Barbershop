'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import LanguageToggle from '@/components/LanguageToggle';
import { useLanguage } from '@/lib/i18n';
import { useNotification } from '@/components/NotificationProvider';
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Scissors,
  List,
  Package,
  Receipt,
  FileText,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang } = useLanguage();
  const { confirm, notifySuccess, notifyError } = useNotification();
  const [isOpen, setIsOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const menuItems = [
    {
      name: lang === 'id' ? 'Dashboard Utama' : 'Dashboard',
      href: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: lang === 'id' ? 'Jadwal Booking' : 'Appointments',
      href: '/admin/booking',
      icon: CalendarCheck,
    },
    {
      name: lang === 'id' ? 'Data Pelanggan' : 'Customers',
      href: '/admin/pelanggan',
      icon: Users,
    },
    {
      name: lang === 'id' ? 'Kapster Barber' : 'Barbers',
      href: '/admin/barber',
      icon: Scissors,
    },
    {
      name: lang === 'id' ? 'Katalog Layanan' : 'Services',
      href: '/admin/layanan',
      icon: List,
    },
    {
      name: lang === 'id' ? 'Produk Ritel' : 'Retail Products',
      href: '/admin/produk',
      icon: Package,
    },
    {
      name: lang === 'id' ? 'Transaksi Kasir' : 'POS Cashier',
      href: '/admin/transaksi',
      icon: Receipt,
    },
    {
      name: lang === 'id' ? 'Laporan Omzet' : 'Financial Reports',
      href: '/admin/laporan',
      icon: FileText,
    },
  ];

  const handleLogout = async () => {
    const agreed = await confirm({
      title: lang === 'id' ? 'Keluar dari Portal Admin?' : 'Sign Out of Admin Portal?',
      description:
        lang === 'id'
          ? 'Sesi admin Anda akan diakhiri. Anda perlu login kembali untuk mengakses POS kasir dan pengelolaan barbershop.'
          : 'Your admin session will be ended. You will need to sign in again to access POS and management tools.',
      confirmLabel: lang === 'id' ? 'Ya, Keluar' : 'Yes, Sign Out',
      cancelLabel: lang === 'id' ? 'Batal' : 'Cancel',
      variant: 'danger',
      icon: 'logout',
    });
    if (!agreed) return;

    try {
      setLoggingOut(true);
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (!res.ok) {
        throw new Error('Logout failed');
      }
      setIsOpen(false);
      notifySuccess(
        lang === 'id' ? 'Berhasil Keluar' : 'Signed Out Successfully',
        lang === 'id'
          ? 'Sesi admin telah diakhiri dengan aman. Sampai jumpa kembali.'
          : 'Your admin session has been safely closed.'
      );
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
      notifyError(
        lang === 'id' ? 'Gagal Keluar' : 'Sign Out Failed',
        lang === 'id'
          ? 'Terjadi kendala saat mengakhiri sesi. Silakan coba lagi.'
          : 'Something went wrong while signing out. Please try again.'
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Clean Sticky Mobile Topbar (prevents floating button overlap on scroll) */}
      <div className="md:hidden sticky top-0 z-30 h-16 px-4 bg-white border-b border-zinc-200/90 flex items-center justify-between no-print">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <span className="text-xl">💈</span>
          <span className="text-base font-bold tracking-tight text-zinc-950">
            Barbershop <span className="text-zinc-400 font-medium">POS</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Menu"
          className="p-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-900 shadow-xs focus:outline-none"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 h-screen w-64 bg-white text-zinc-800 border-r border-zinc-200/90 z-50 flex flex-col justify-between transition-transform duration-200 sidebar ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex-1 flex flex-col min-h-0">
          {/* Brand */}
          <div className="h-20 px-6 border-b border-zinc-100 flex items-center justify-between shrink-0">
            <Link href="/admin/dashboard" className="flex items-center gap-3">
              <span className="text-xl">💈</span>
              <span className="text-base font-bold tracking-tight text-zinc-950">
                Barbershop <span className="text-zinc-400 font-medium">POS</span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close Menu"
              className="md:hidden p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 overflow-y-auto flex-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-zinc-950 text-white shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
                  }`}
                >
                  <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-white' : 'text-zinc-500'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-zinc-100 space-y-2 text-sm">
          <div className="flex items-center justify-between px-1 mb-1">
            <span className="text-xs font-semibold text-zinc-400">BAHASA / LANG</span>
            <LanguageToggle />
          </div>

          <Link
            href="/"
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 font-semibold transition-colors"
          >
            <span>{lang === 'id' ? 'Halaman Beranda' : 'Public Homepage'}</span>
            <ArrowUpRight className="w-4 h-4 text-zinc-400" />
          </Link>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-zinc-600 hover:text-red-700 hover:bg-red-50 font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{loggingOut ? '...' : (lang === 'id' ? 'Keluar Akun' : 'Sign Out')}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
