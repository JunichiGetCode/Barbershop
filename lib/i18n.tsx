'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'id' | 'en';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  id: {
    // Top Bar
    'demo.badge': 'SISTEM CLOUD BARBERSHOP • NEXT.JS 15 & AZURE LOAD BALANCER',
    'demo.customer_booking': 'Reservasi Pelanggan',
    'demo.admin_portal': 'Portal Admin',

    // Navigation
    'nav.services': 'Layanan',
    'nav.barbers': 'Kapster',
    'nav.products': 'Produk',
    'nav.portals': 'Portal Masuk',
    'nav.architecture': 'Arsitektur',
    'nav.booking_btn': 'Reservasi Online',
    'nav.admin_btn': 'Masuk Admin',

    // Hero
    'hero.badge': 'Sistem Kasir & Reservasi Barbershop Online',
    'hero.title': 'Sistem reservasi potong rambut & kasir barbershop modern.',
    'hero.desc': 'Solusi digital lengkap: reservasi antrean mandiri bagi pelanggan serta dashboard kasir & pembukuan komprehensif bagi pengelola barbershop.',
    'hero.btn_booking': 'Booking Potong Rambut',
    'hero.btn_admin': 'Buka Portal Admin',
    'hero.btn_services': 'Lihat Daftar Layanan →',
    'hero.stat_services': 'Paket Layanan',
    'hero.stat_barbers': 'Kapster Profesional',
    'hero.stat_bookings': 'Reservasi Booking',
    'hero.stat_transactions': 'Transaksi Kasir',

    // Portals
    'portals.tag': 'OTENTIKASI DUA PERAN',
    'portals.title': 'Dua Portal Terpisah Sesuai Kebutuhan',
    'portals.desc': 'Sistem memisahkan akses otentikasi antara Pelanggan (Customer) dan Pengelola (Admin/Kasir) secara aman dengan cookie HTTP-only terisolasi.',
    'portals.customer_title': 'Portal Pelanggan',
    'portals.customer_desc': 'Disediakan khusus untuk pelanggan yang ingin memesan antrean potong rambut secara mandiri tanpa antre di lokasi.',
    'portals.c1': 'Booking layanan & pilih kapster favorit',
    'portals.c2': 'Pilih tanggal & slot jam kedatangan yang fleksibel',
    'portals.c3': 'Pantau status konfirmasi reservasi secara langsung',
    'portals.c4': 'Tersedia tombol Masuk Demo 1-Klik (customer@gmail.com)',
    'portals.customer_btn': 'Buka Portal Pelanggan',
    'portals.register_link': 'Daftar Akun Baru',

    'portals.admin_title': 'Portal Administrator & Kasir',
    'portals.admin_desc': 'Pusat kendali operasional kasir, inventaris produk ritel, verifikasi jadwal booking, dan laporan omzet harian.',
    'portals.a1': 'Konfirmasi dan kelola jadwal booking pelanggan',
    'portals.a2': 'Kasir POS cepat dengan struk transaksi otomatis',
    'portals.a3': 'Manajemen data pelanggan, kapster, dan katalog layanan',
    'portals.a4': 'Tersedia tombol Masuk Demo 1-Klik (admin@admin.com)',
    'portals.admin_btn': 'Buka Portal Admin',

    // Services Section
    'services.tag': '01 • DAFTAR LAYANAN & TARIF',
    'services.title': 'Pilihan Layanan Potong & Perawatan Rambut',
    'services.desc': 'Harga transparan dan terstandarisasi untuk setiap potongan dan perawatan rambut pria.',
    'services.included': 'Termasuk konsultasi model rambut, cuci rambut, dan pemakaian pomade/styling wax.',
    'services.book_now': 'Pilih Jadwal',

    // Barbers Section
    'barbers.tag': '02 • TIM KAPSTER PROFESIONAL',
    'barbers.title': 'Kapster & Barber Ahli Berpengalaman',
    'barbers.desc': 'Tenaga ahli terverifikasi dengan jam terbang tinggi dalam seni potong rambut dan perawatan pria.',
    'barbers.available': 'Tersedia Hari Ini',
    'barbers.pick': 'Pilih Kapster →',

    // Products Section
    'products.tag': '03 • INVENTARIS TOKO RITEL',
    'products.title': 'Produk Perawatan Rambut Pria',
    'products.desc': 'Katalog produk hair care original yang terintegrasi langsung dengan mesin kasir kasir POS.',
    'products.stock': 'Stok Tersedia',

    // Architecture
    'arch.tag': '04 • SPESIFIKASI TEKNOLOGI • NEXT.JS 15',
    'arch.title': 'Arsitektur Rekayasa Perangkat Lunak',
    'arch.desc': 'Dibangun dengan fondasi Fullstack Next.js yang ringan, berkecepatan tinggi, dan modular.',
    'arch.fe_title': 'React 19 & Tailwind CSS',
    'arch.fe_desc': 'App Router, Server Components untuk pemuatan halaman instan, dan Client Components interaktif untuk formulir reservasi & kasir.',
    'arch.be_title': 'Node.js Route Handlers',
    'arch.be_desc': 'REST API terstruktur dengan otentikasi JWT ganda berbasis HTTP-only cookie terisolasi (auth_token & customer_token).',
    'arch.db_title': 'Prisma ORM & SQLite',
    'arch.db_desc': 'Penyimpanan data lokal mandiri (database.sqlite) dengan skema relasional terstruktur yang siap pakai.',

    // Footer
    'footer.rights': 'Seluruh Hak Cipta Dilindungi.',
    'footer.customer_login': 'Login Pelanggan',
    'footer.customer_booking': 'Booking Online',
    'footer.admin_portal': 'Portal Admin',

    // Customer Login & Register
    'auth.back_home': 'Kembali ke Beranda',
    'auth.customer_login_title': 'Masuk Portal Pelanggan',
    'auth.customer_login_subtitle': 'Masuk untuk reservasi jadwal potong rambut & riwayat kunjungan Anda',
    'auth.demo_customer_btn': '1-Klik Masuk Sebagai Demo Pelanggan',
    'auth.demo_customer_desc': 'Klik untuk langsung masuk tanpa mengetik email dan kata sandi.',
    'auth.or_manual': 'atau masuk dengan akun Anda',
    'auth.email_label': 'Alamat Email',
    'auth.password_label': 'Kata Sandi',
    'auth.login_btn': 'Masuk Akun',
    'auth.no_account': 'Belum memiliki akun?',
    'auth.register_now': 'Daftar Sekarang',
    'auth.are_you_admin': 'Anda staf atau kasir?',
    'auth.to_admin_portal': 'Buka Portal Admin',

    // Customer Register
    'auth.customer_reg_title': 'Daftar Akun Pelanggan',
    'auth.customer_reg_subtitle': 'Daftarkan diri Anda untuk kemudahan booking jadwal potong rambut',
    'auth.name_label': 'Nama Lengkap',
    'auth.phone_label': 'Nomor WhatsApp / HP',
    'auth.reg_btn': 'Daftar & Masuk',
    'auth.have_account': 'Sudah memiliki akun?',
    'auth.login_here': 'Masuk di sini',

    // Customer Booking Form
    'booking.portal_badge': 'Portal Pelanggan',
    'booking.logout': 'Keluar',
    'booking.page_title': 'Reservasi Jadwal Potong Rambut',
    'booking.page_subtitle': 'Pilih layanan terbaik, kapster andalan, dan tentukan waktu kedatangan Anda tanpa perlu antre lama di barbershop.',
    'booking.form_title': 'Formulir Reservasi Baru',
    'booking.step_badge': 'Langkah Mudah',
    'booking.step1': '1. Pilih Paket Layanan',
    'booking.step2': '2. Pilih Kapster / Barber',
    'booking.step3': '3. Tanggal Kunjungan',
    'booking.step4': '4. Jam Kedatangan',
    'booking.step5': '5. Catatan / Model Rambut yang Diinginkan (Opsional)',
    'booking.step5_placeholder': 'Contoh: Model undercut rapi samping, atas dirapikan sedikit saja.',
    'booking.summary_title': 'Ringkasan Pemesanan Anda',
    'booking.summary_service': 'Layanan Dipilih:',
    'booking.summary_barber': 'Kapster:',
    'booking.summary_schedule': 'Jadwal:',
    'booking.submit_btn': 'Konfirmasi & Kirim Jadwal Booking',
    'booking.history_title': 'Riwayat Reservasi Saya',
    'booking.empty_history': 'Belum ada riwayat booking.',
    'booking.empty_desc': 'Silakan lengkapi formulir di sebelah kiri untuk mengajukan reservasi pertama Anda.',
    'booking.note_title': 'Ketentuan Kedatangan:',
    'booking.note_desc': 'Harap datang 5-10 menit sebelum jam reservasi yang dipilih. Tunjukkan kode booking kepada kasir saat Anda tiba di lokasi.',

    // Admin Common
    'admin.booking_title': 'Jadwal Booking Pelanggan',
    'admin.booking_subtitle': 'Kelola reservasi online dari seluruh pelanggan secara langsung dan terorganisir.',
    'admin.stat_total': 'Total Reservasi',
    'admin.stat_pending': 'Menunggu Konfirmasi',
    'admin.stat_confirmed': 'Telah Dikonfirmasi',
    'admin.stat_completed': 'Selesai',
    'admin.filter_all': 'Semua',
    'admin.action_confirm': 'Konfirmasi',
    'admin.action_finish': 'Selesai',
    'admin.action_cancel': 'Batalkan',
  },
  en: {
    // Top Bar
    'demo.badge': 'CLOUD BARBERSHOP SYSTEM • NEXT.JS 15 & AZURE LOAD BALANCER',
    'demo.customer_booking': 'Customer Booking',
    'demo.admin_portal': 'Admin Portal',

    // Navigation
    'nav.services': 'Services',
    'nav.barbers': 'Barbers',
    'nav.products': 'Products',
    'nav.portals': 'Login Portals',
    'nav.architecture': 'Architecture',
    'nav.booking_btn': 'Book Online',
    'nav.admin_btn': 'Admin Login',

    // Hero
    'hero.badge': 'Barbershop POS & Online Booking System',
    'hero.title': 'Modern haircut booking & barbershop POS management system.',
    'hero.desc': 'Complete digital solution: self-service customer appointment booking and comprehensive cashier & financial dashboard for barbershop managers.',
    'hero.btn_booking': 'Book Haircut Now',
    'hero.btn_admin': 'Open Admin Portal',
    'hero.btn_services': 'View Services & Pricing →',
    'hero.stat_services': 'Service Packages',
    'hero.stat_barbers': 'Master Barbers',
    'hero.stat_bookings': 'Online Bookings',
    'hero.stat_transactions': 'Completed Sales',

    // Portals
    'portals.tag': 'DUAL ROLE AUTHENTICATION',
    'portals.title': 'Two Dedicated Portals For Your Needs',
    'portals.desc': 'The system securely separates authentication access between Customers and Store Administrators using isolated HTTP-only cookies.',
    'portals.customer_title': 'Customer Portal',
    'portals.customer_desc': 'Dedicated self-service platform for clients to schedule haircut appointments and avoid waiting in long lines.',
    'portals.c1': 'Book services & select your preferred barber',
    'portals.c2': 'Select flexible arrival dates and time slots',
    'portals.c3': 'Track real-time confirmation status of appointments',
    'portals.c4': 'Instant 1-Click Demo Login available (customer@gmail.com)',
    'portals.customer_btn': 'Open Customer Portal',
    'portals.register_link': 'Register New Account',

    'portals.admin_title': 'Administrator & POS Portal',
    'portals.admin_desc': 'Central operational hub for point of sale, retail products inventory, appointment verifications, and financial reports.',
    'portals.a1': 'Confirm and manage customer appointment schedules',
    'portals.a2': 'High-speed POS cashier with automatic digital receipts',
    'portals.a3': 'Manage customer records, barber staff, and service catalog',
    'portals.a4': 'Instant 1-Click Demo Login available (admin@admin.com)',
    'portals.admin_btn': 'Open Admin Portal',

    // Services Section
    'services.tag': '01 • SERVICES & PRICING MENU',
    'services.title': 'Haircut Packages & Grooming Services',
    'services.desc': 'Standardized and transparent pricing for every men haircut and styling treatment.',
    'services.included': 'Includes hair consultation, head wash, and premium pomade/wax styling.',
    'services.book_now': 'Book Slot',

    // Barbers Section
    'barbers.tag': '02 • MASTER BARBERS TEAM',
    'barbers.title': 'Experienced & Certified Barbers',
    'barbers.desc': 'Verified master barbers with extensive years of craftsmanship in classic and modern gentlemen grooming.',
    'barbers.available': 'Available Today',
    'barbers.pick': 'Select Barber →',

    // Products Section
    'products.tag': '03 • RETAIL PRODUCTS INVENTORY',
    'products.title': 'Men Grooming & Styling Products',
    'products.desc': 'Authentic hair care and styling catalog seamlessly integrated with the POS checkout system.',
    'products.stock': 'In Stock',

    // Architecture
    'arch.tag': '04 • TECHNICAL ARCHITECTURE • NEXT.JS 15',
    'arch.title': 'Engineering Architecture & Stack',
    'arch.desc': 'Built from the ground up with a lightweight, high-performance, and modular Fullstack Next.js architecture.',
    'arch.fe_title': 'React 19 & Tailwind CSS',
    'arch.fe_desc': 'App Router, Server Components for instantaneous page load, and interactive Client Components for booking & POS cashier.',
    'arch.be_title': 'Node.js Route Handlers',
    'arch.be_desc': 'Structured REST API with dual-role JWT authentication utilizing isolated HTTP-only cookies (auth_token & customer_token).',
    'arch.db_title': 'Prisma ORM & SQLite',
    'arch.db_desc': 'Zero-config standalone database (database.sqlite) featuring a clean relational schema ready for deployment.',

    // Footer
    'footer.rights': 'All Rights Reserved.',
    'footer.customer_login': 'Customer Login',
    'footer.customer_booking': 'Book Online',
    'footer.admin_portal': 'Admin Portal',

    // Customer Login & Register
    'auth.back_home': 'Back to Homepage',
    'auth.customer_login_title': 'Customer Portal Sign In',
    'auth.customer_login_subtitle': 'Sign in to schedule haircut appointments and view your booking history',
    'auth.demo_customer_btn': '1-Click Sign In as Demo Customer',
    'auth.demo_customer_desc': 'Click to immediately test the customer portal without filling credentials.',
    'auth.or_manual': 'or sign in with your credentials',
    'auth.email_label': 'Email Address',
    'auth.password_label': 'Password',
    'auth.login_btn': 'Sign In',
    'auth.no_account': "Don't have an account?",
    'auth.register_now': 'Register Now',
    'auth.are_you_admin': 'Are you a staff or cashier?',
    'auth.to_admin_portal': 'Open Admin Portal',

    // Customer Register
    'auth.customer_reg_title': 'Customer Registration',
    'auth.customer_reg_subtitle': 'Create your account for easy haircut booking and queue management',
    'auth.name_label': 'Full Name',
    'auth.phone_label': 'WhatsApp / Phone Number',
    'auth.reg_btn': 'Register & Sign In',
    'auth.have_account': 'Already have an account?',
    'auth.login_here': 'Sign in here',

    // Customer Booking Form
    'booking.portal_badge': 'Customer Portal',
    'booking.logout': 'Sign Out',
    'booking.page_title': 'Haircut Appointment Booking',
    'booking.page_subtitle': 'Choose your favorite service, expert barber, and preferred time slot without waiting in queues.',
    'booking.form_title': 'New Reservation Form',
    'booking.step_badge': 'Easy Steps',
    'booking.step1': '1. Choose Service Package',
    'booking.step2': '2. Select Barber',
    'booking.step3': '3. Appointment Date',
    'booking.step4': '4. Arrival Time Slot',
    'booking.step5': '5. Notes / Desired Hairstyle (Optional)',
    'booking.step5_placeholder': 'Example: Clean low taper fade on sides, slight trim on top.',
    'booking.summary_title': 'Your Reservation Summary',
    'booking.summary_service': 'Selected Service:',
    'booking.summary_barber': 'Barber:',
    'booking.summary_schedule': 'Schedule:',
    'booking.submit_btn': 'Confirm & Submit Booking',
    'booking.history_title': 'My Reservation History',
    'booking.empty_history': 'No active bookings yet.',
    'booking.empty_desc': 'Fill out the form on the left to submit your first appointment.',
    'booking.note_title': 'Arrival Guidelines:',
    'booking.note_desc': 'Please arrive 5-10 minutes prior to your scheduled slot. Present your booking code to the cashier upon arrival.',

    // Admin Common
    'admin.booking_title': 'Customer Appointments',
    'admin.booking_subtitle': 'Manage real-time online appointment requests submitted by customers.',
    'admin.stat_total': 'Total Bookings',
    'admin.stat_pending': 'Pending Confirmation',
    'admin.stat_confirmed': 'Confirmed',
    'admin.stat_completed': 'Completed',
    'admin.filter_all': 'All',
    'admin.action_confirm': 'Confirm',
    'admin.action_finish': 'Complete',
    'admin.action_cancel': 'Cancel',
  },
};

const LanguageContext = createContext<LanguageContextType>({
  lang: 'id',
  setLang: () => {},
  toggleLang: () => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('id');

  useEffect(() => {
    const saved = localStorage.getItem('barbershop_lang') as Language | null;
    if (saved === 'id' || saved === 'en') {
      setLangState(saved);
    }
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('barbershop_lang', newLang);
  };

  const toggleLang = () => {
    const nextLang = lang === 'id' ? 'en' : 'id';
    setLang(nextLang);
  };

  const t = (key: string): string => {
    return translations[lang]?.[key] || translations['id']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
