<div align="center">

# 💈 BARBERSHOP MANAGEMENT & ONLINE BOOKING SYSTEM
### Fullstack Web Application — Built with Next.js 15, React 19, Node.js & Prisma (PostgreSQL)

![Next.js](https://img.shields.io/badge/Next.js-15.x-black?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19.x-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.x-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

Aplikasi web modern untuk manajemen operasional dan reservasi online barbershop. Mengusung desain **Modern Minimalism** yang bersih, tipografi besar yang mudah terbaca, sistem **Bilingual (ID/EN)**, serta **Dual-Role Authentication** yang memisahkan portal Pelanggan dan Administrator kasir.

*(Dimigrasi dari arsitektur monolit Laravel Blade ke Fullstack Next.js App Router)*

</div>

---

## 📌 Tentang Proyek

Aplikasi **Barbershop** menyediakan solusi digital dua arah:
1. **Bagi Pelanggan (Customer):** Reservasi mandiri jadwal potong rambut, memilih paket layanan, memilih kapster/barber andalan, memilih slot jam kedatangan, dan memantau status antrean secara real-time.
2. **Bagi Pengelola (Admin & Kasir):** Manajemen antrean booking, mesin kasir POS cepat, buku kontak pelanggan (integrasi WhatsApp), katalog layanan, inventaris produk ritel, dan pencetakan laporan keuangan.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|---|---|
| ✂️ **Portal Booking Customer** | Reservasi mandiri dengan pemilihan layanan, kapster, tanggal, dan slot jam kedatangan |
| 🛡️ **Otentikasi Dua Peran (Dual-Role)** | Pemisahan cookie HTTP-only antara Admin (`auth_token`) dan Customer (`customer_token`) |
| 🌐 **Sistem Pengubah Bahasa (ID / EN)** | Tombol switch bahasa instan terintegrasi dengan penyimpanan sesi `localStorage` |
| 📊 **Dashboard Utama Admin** | Ringkasan metrik statistik real-time, preview booking masuk, dan transaksi kasir |
| 📅 **Manajemen Jadwal Booking** | Filter status antrean, tombol aksi Konfirmasi / Selesai / Batalkan, serta link chat WhatsApp |
| 💰 **Kasir POS & Struk Otomatis** | Pencatatan transaksi penjualan cepat dengan kode unik otomatis (`TRX-YYYYMMDD-XXXX`) |
| 👤 **Buku Kontak Pelanggan** | CRUD data pelanggan dengan tautan langsung kirim pesan WhatsApp (`wa.me`) |
| 💈 **Manajemen Kapster & Layanan** | Kelola profil kapster, keahlian, paket layanan, dan standarisasi tarif Rupiah |
| 📦 **Inventaris Produk Ritel** | Manajemen stok pomade, tonic, dan perlengkapan perawatan rambut pria |
| 📋 **Laporan Keuangan & Cetak PDF** | Rekap total omzet dan riwayat pembayaran siap cetak (`window.print`) |

---

## 🔑 Akses & Kredensial Demo

| Portal | URL Path | Akun Demo | Kata Sandi | Fitur Unggulan |
|---|---|---|---|---|
| **Portal Pelanggan** | `/customer/login` | `customer@gmail.com` | `password` | Tombol 1-Click Demo Login Customer |
| **Registrasi Pelanggan** | `/customer/register` | *(Pendaftaran mandiri)* | - | Pendaftaran akun baru langsung masuk |
| **Portal Administrator** | `/admin/login` | `admin@admin.com` | `password` | Tombol 1-Click Demo Login Admin |

---

## 🛠️ Tech Stack

- **Fullstack Framework:** Next.js 15 (App Router, Server & Client Components)
- **Frontend UI:** React 19, Tailwind CSS, Lucide React Icons
- **Backend / API:** Node.js Runtime, Route Handlers (`app/api/*`)
- **Database & ORM:** PostgreSQL & Prisma ORM 5.x
- **Keamanan:** JSON Web Token (`jose`), Password Hashing (`bcryptjs`), HTTP-Only Cookies
- **Bahasa:** TypeScript

---

## 🚀 Panduan Memulai (Getting Started)

### 1. Klon Repositori & Instal Dependensi
```bash
git clone https://github.com/JunichiGetCode/Barbershop.git
cd Barbershop
npm install
```

### 2. Konfigurasi Environment (`.env`)
Salin file `.env.example` ke `.env`, lalu sesuaikan kredensial PostgreSQL (lokal maupun cloud):
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/Barbershop?schema=public"
JWT_SECRET="barbershop-super-secret-jwt-key-2026"
SERVER_NAME="ws01"
COOKIE_SECURE="false"
```

### 3. Migrasi & Seed Database PostgreSQL
Pastikan database `Barbershop` sudah dibuat di PostgreSQL (via DBeaver / `psql` / AWS RDS), lalu jalankan:
```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### 4. Menjalankan Server Development
```bash
npm run dev
```
Buka browser Anda dan akses: **http://localhost:3000**

### 5. Build Produksi & Deployment Cloud (AWS EC2 / Azure VM / Load Balancer)
```bash
npm run build
npm start
```

#### ☁️ Panduan Deployment Cloud & Load Balancer:
- **Server Name Indicator:** Set `SERVER_NAME="ws01"` pada VM 1 dan `SERVER_NAME="ws02"` pada VM 2 di file `.env`. Hostname ini akan otomatis muncul pada bagian footer aplikasi ("Served from: ...") untuk membuktikan distribusi trafik Load Balancer.
- **Health Check Probe:** Endpoint `/api/health` dapat digunakan langsung oleh AWS ALB Target Group / Azure Load Balancer Health Probe pada port 80 tanpa memerlukan token autentikasi.
- **Cookie HTTP Port 80:** Set `COOKIE_SECURE="false"` pada `.env` agar cookie login berfungsi normal saat diakses melalui HTTP port 80.

---

## 📡 Daftar Endpoint REST API (Node.js)

### Autentikasi
- `POST /api/auth/login` - Login admin
- `POST /api/auth/logout` - Logout admin
- `GET /api/auth/me` - Cek sesi admin
- `POST /api/customer/auth/login` - Login customer
- `POST /api/customer/auth/register` - Registrasi customer baru
- `POST /api/customer/auth/logout` - Logout customer
- `GET /api/customer/auth/me` - Cek profil customer

### Reservasi & Booking
- `GET /api/customer/options` - Opsi layanan & kapster untuk form reservasi
- `GET /api/customer/booking` - Riwayat booking milik customer yang login
- `POST /api/customer/booking` - Mengajukan booking baru
- `GET /api/booking` - Mengambil seluruh booking (Admin)
- `PATCH /api/booking/[id]` - Memperbarui status booking (Konfirmasi / Selesai / Batal)
- `DELETE /api/booking/[id]` - Menghapus booking (Admin)

### Manajemen Kasir & Toko
- `GET, POST /api/pelanggan` & `PUT, DELETE /api/pelanggan/[id]` - CRUD Pelanggan
- `GET, POST /api/barber` & `PUT, DELETE /api/barber/[id]` - CRUD Kapster
- `GET, POST /api/layanan` & `PUT, DELETE /api/layanan/[id]` - CRUD Layanan
- `GET, POST /api/produk` & `PUT, DELETE /api/produk/[id]` - CRUD Produk
- `GET, POST /api/transaksi` & `DELETE /api/transaksi/[id]` - Transaksi Kasir
- `GET /api/dashboard` - Data ringkasan dashboard
- `GET /api/laporan` - Rekapitulasi omzet dan laporan keuangan

---

<div align="center">
  Dibuat dengan ❤️ menggunakan Next.js 15, React 19, Node.js & Prisma ORM
</div>
