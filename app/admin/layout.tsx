import Sidebar from '@/components/Sidebar';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50/60 text-zinc-900 selection:bg-zinc-900 selection:text-white">
      <div className="flex-1 flex">
        <Sidebar />
        <main className="flex-1 md:ml-64 pt-16 md:pt-8 px-4 sm:px-6 lg:px-8 pb-8 w-full max-w-full overflow-x-hidden main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
