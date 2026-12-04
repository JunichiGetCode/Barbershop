'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import { useNotification } from '@/components/NotificationProvider';
import LanguageToggle from '@/components/LanguageToggle';
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const { notifySuccess, notifyError } = useNotification();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const executeLogin = async (loginEmail: string, loginPass: string) => {
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg =
          data.error ||
          (lang === 'id' ? 'Email atau kata sandi salah!' : 'Invalid email or password!');
        setError(msg);
        notifyError(lang === 'id' ? 'Login Admin Gagal' : 'Admin Sign In Failed', msg);
        setLoading(false);
        return;
      }

      const displayName = data.user?.name || 'Admin';
      notifySuccess(
        lang === 'id' ? 'Login Admin Berhasil' : 'Welcome Back, Admin',
        lang === 'id'
          ? `Selamat datang kembali, ${displayName}. Mengarahkan ke Dashboard POS...`
          : `Signed in as ${displayName}. Redirecting to POS Dashboard...`
      );

      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      const msg =
        lang === 'id'
          ? 'Terjadi kendala saat login. Silakan coba kembali.'
          : 'An error occurred during login. Please try again.';
      setError(msg);
      notifyError(lang === 'id' ? 'Koneksi Bermasalah' : 'Connection Issue', msg);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await executeLogin(email, password);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-zinc-50 text-zinc-900 selection:bg-zinc-900 selection:text-white">
      {/* Back to Home Link & Language Toggle */}
      <div className="w-full max-w-md mb-6 flex items-center justify-between text-sm text-zinc-500">
        <Link
          href="/"
          className="inline-flex items-center gap-2 hover:text-zinc-950 font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{lang === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}</span>
        </Link>
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md bg-white border border-zinc-200/90 rounded-2xl p-8 sm:p-10 shadow-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-zinc-100 flex items-center justify-center text-2xl mx-auto mb-4 shadow-xs">
            💈
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950">
            {lang === 'id' ? 'Masuk Portal Staf & Admin' : 'Staff & Admin Sign In'}
          </h1>
          <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
            {lang === 'id'
              ? 'Kelola operasional, kasir POS, dan jadwal booking barbershop'
              : 'Manage operations, POS cashier, and appointments'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-sm">
          <div>
            <label className="block text-zinc-800 font-semibold mb-2">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@barbershop.com"
              className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-zinc-800 font-semibold mb-2">
              {lang === 'id' ? 'Kata Sandi' : 'Password'}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-bold transition-all mt-3 disabled:opacity-50 shadow-sm"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{lang === 'id' ? 'Memvalidasi...' : 'Validating...'}</span>
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>{lang === 'id' ? 'Masuk Akun' : 'Sign In'}</span>
              </span>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-zinc-100 text-center text-xs text-zinc-400">
          {lang === 'id'
            ? 'Sistem Manajemen Operasional & Kasir POS Barbershop'
            : 'Barbershop POS & Operations Management System'}
        </div>
      </div>
    </div>
  );
}
