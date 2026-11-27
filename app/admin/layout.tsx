import Sidebar from '@/components/Sidebar';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50/60 text-zinc-900 selection:bg-zinc-900 selection:text-white">
      {/* Top Minimal Utility Bar */}
      <div className="no-print bg-white text-zinc-600 text-xs py-2.5 px-4 md:px-8 border-b border-zinc-200/80 flex items-center justify-between z-30">
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-zinc-700 font-medium text-xs">
            Admin Workspace &bull; Barbershop POS &amp; Booking Management
          </span>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-zinc-900 transition-colors text-xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Website Depan</span>
        </Link>
      </div>

      <div className="flex-1 flex">
        <Sidebar />
        <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8 w-full max-w-full overflow-x-hidden main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
