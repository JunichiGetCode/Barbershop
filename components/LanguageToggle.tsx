'use client';

import React from 'react';
import { useLanguage } from '@/lib/i18n';
import { Globe } from 'lucide-react';

export default function LanguageToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-lg border border-zinc-200 bg-zinc-100/80 text-xs font-medium text-zinc-600 ${className}`}
    >
      <div className="flex items-center gap-1 px-1.5 text-zinc-400">
        <Globe className="w-3.5 h-3.5" />
      </div>
      <button
        type="button"
        onClick={() => setLang('id')}
        className={`px-2.5 py-1 rounded-md transition-all text-xs ${
          lang === 'id'
            ? 'bg-white text-zinc-950 font-bold shadow-xs'
            : 'text-zinc-500 hover:text-zinc-900'
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 rounded-md transition-all text-xs ${
          lang === 'en'
            ? 'bg-white text-zinc-950 font-bold shadow-xs'
            : 'text-zinc-500 hover:text-zinc-900'
        }`}
      >
        EN
      </button>
    </div>
  );
}
