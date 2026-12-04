'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Do not render admin sidebar on /admin/login
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50/60 text-zinc-900 selection:bg-zinc-900 selection:text-white">
      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar />
        <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 w-full max-w-full overflow-x-hidden main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
