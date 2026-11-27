import Sidebar from '@/components/Sidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
