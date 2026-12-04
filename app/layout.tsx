import type { Metadata } from 'next';
import './globals.css';
import { LanguageProvider } from '@/lib/i18n';
import { NotificationProvider } from '@/components/NotificationProvider';

export const metadata: Metadata = {
  title: 'Gentlemen Barbershop — Potong Rambut & Reservasi Online',
  description: 'Sistem manajemen kasir POS & reservasi online barbershop modern dengan Next.js, React, Node.js & PostgreSQL',
  icons: {
    icon: '/favicon.svg?v=2',
    shortcut: '/favicon.svg?v=2',
    apple: '/favicon.svg?v=2',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" />
      </head>
      <body suppressHydrationWarning className="antialiased min-h-screen text-zinc-900 bg-white">
        <LanguageProvider>
          <NotificationProvider>
            {children}
          </NotificationProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
