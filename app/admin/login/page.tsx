'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';
import LanguageToggle from '@/components/LanguageToggle';
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  Zap,
} from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { lang } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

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
        setError(data.error || (lang === 'id' ? 'Email atau kata sandi salah!' : 'Invalid email or password!'));
        setLoading(false);
        setDemoLoading(false);
        return;
      }

      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      setError(lang === 'id' ? 'Terjadi kendala saat login. Silakan coba kembali.' : 'An error occurred during login. Please try again.');
      setLoading(false);
      setDemoLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await executeLogin(email, password);
  };

  const handleDemoLogin = async () => {
    setEmail('admin@admin.com');
    setPassword('password');
    setDemoLoading(true);
    await executeLogin('admin@admin.com', 'password');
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
            {lang === 'id' ? 'Masuk Administrator' : 'Administrator Sign In'}
          </h1>
          <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
            {lang === 'id'
              ? 'Kelola operasional, kasir POS, dan jadwal booking barbershop'
              : 'Manage operations, POS cashier, and appointments'}
          </p>
        </div>

        {/* 1-Click Demo Login Highlight Button */}
        <div className="mb-6">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={demoLoading || loading}
            className="w-full py-3 px-5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-bold tracking-wide transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 shadow-xs"
          >
            {demoLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                <span>{lang === 'id' ? 'Memproses demo...' : 'Processing demo...'}</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>{lang === 'id' ? '1-Klik Masuk Demo Administrator' : '1-Click Sign In as Demo Admin'}</span>
              </>
            )}
          </button>
          <p className="text-xs text-zinc-400 text-center mt-2 font-medium">
            {lang === 'id'
              ? 'Klik untuk langsung masuk tanpa mengisi formulir.'
              : 'Instant access without typing credentials.'}
          </p>
        </div>

        <div className="relative flex py-2 items-center mb-6">
          <div className="flex-grow border-t border-zinc-200"></div>
          <span className="flex-shrink mx-3 text-xs text-zinc-400 font-semibold uppercase tracking-wider">
            {lang === 'id' ? 'atau masuk manual' : 'or manual login'}
          </span>
          <div className="flex-grow border-t border-zinc-200"></div>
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
              placeholder="admin@admin.com"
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
            disabled={loading || demoLoading}
            className="w-full py-3 px-5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-sm font-bold transition-all mt-3 disabled:opacity-50 border border-zinc-200"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{lang === 'id' ? 'Memvalidasi...' : 'Validating...'}</span>
              </span>
            ) : (
              <span>{lang === 'id' ? 'Masuk Manual' : 'Sign In'}</span>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-zinc-100 text-center text-xs sm:text-sm text-zinc-500 space-y-2">
          <div>
            Default: <span className="font-mono text-zinc-900 font-bold">admin@admin.com</span> /{' '}
            <span className="font-mono text-zinc-900 font-bold">password</span>
          </div>
          <div>
            {lang === 'id' ? 'Ingin memesan potong rambut?' : 'Looking to book a haircut?'}{' '}
            <Link href="/customer/login" className="text-zinc-950 font-bold hover:underline">
              {lang === 'id' ? 'Login Pelanggan' : 'Customer Login'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
