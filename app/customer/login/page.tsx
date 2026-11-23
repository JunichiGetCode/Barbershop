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
  CalendarCheck,
} from 'lucide-react';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const executeLogin = async (loginEmail: string, loginPass: string) => {
    setError('');
    try {
      const res = await fetch('/api/customer/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Email atau password salah!');
        setLoading(false);
        setDemoLoading(false);
        return;
      }

      router.push('/customer/booking');
      router.refresh();
    } catch {
      setError('Terjadi kendala saat login. Silakan coba kembali.');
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
    setEmail('customer@gmail.com');
    setPassword('password');
    setDemoLoading(true);
    await executeLogin('customer@gmail.com', 'password');
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-zinc-50 text-zinc-900 selection:bg-zinc-900 selection:text-white">
      {/* Top Header Controls */}
      <div className="w-full max-w-md mb-6 flex items-center justify-between text-sm text-zinc-500">
        <Link
          href="/"
          className="inline-flex items-center gap-2 hover:text-zinc-950 font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('auth.back_home')}</span>
        </Link>
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md bg-white border border-zinc-200/90 rounded-2xl p-8 sm:p-10 shadow-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-zinc-100 flex items-center justify-center text-2xl mx-auto mb-4 shadow-xs">
            ✂️
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950">
            {t('auth.customer_login_title')}
          </h1>
          <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
            {t('auth.customer_login_subtitle')}
          </p>
        </div>

        {/* 1-Click Demo Customer Login */}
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
                <span>Memproses demo...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>{t('auth.demo_customer_btn')}</span>
              </>
            )}
          </button>
          <p className="text-xs text-zinc-400 text-center mt-2 font-medium">
            {t('auth.demo_customer_desc')}
          </p>
        </div>

        <div className="relative flex py-2 items-center mb-6">
          <div className="flex-grow border-t border-zinc-200"></div>
          <span className="flex-shrink mx-3 text-xs text-zinc-400 font-semibold uppercase tracking-wider">
            {t('auth.or_manual')}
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
              {t('auth.email_label')}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="customer@gmail.com"
              className="w-full px-4 py-3 bg-white border border-zinc-300 rounded-xl text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-950 focus:ring-1 focus:ring-zinc-950 transition-all text-sm"
            />
          </div>

          <div>
            <label className="block text-zinc-800 font-semibold mb-2">
              {t('auth.password_label')}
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
                <span>Memvalidasi...</span>
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <CalendarCheck className="w-4 h-4" />
                <span>{t('auth.login_btn')}</span>
              </span>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-zinc-100 flex flex-col gap-2.5 text-center text-xs sm:text-sm text-zinc-500">
          <div>
            {t('auth.no_account')}{' '}
            <Link
              href="/customer/register"
              className="text-zinc-950 font-bold hover:underline"
            >
              {t('auth.register_now')}
            </Link>
          </div>
          <div>
            {t('auth.are_you_admin')}{' '}
            <Link
              href="/admin/login"
              className="text-zinc-600 hover:text-zinc-950 underline font-medium"
            >
              {t('auth.to_admin_portal')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
