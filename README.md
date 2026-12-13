<div align="center">

# 💈 GENTLEMEN BARBERSHOP — MANAGEMENT & ONLINE BOOKING SYSTEM
### Fullstack Web Application — Built with Next.js 15, React 19, Node.js & Prisma (PostgreSQL)

![Next.js](https://img.shields.io/badge/Next.js-15.x-black?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19.x-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.x-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)

Aplikasi web operasional untuk manajemen kasir POS dan reservasi online barbershop. Mengusung desain **Modern Minimalism** yang bersih dan responsif, sistem **Bilingual (ID/EN)**, **Dual-Role Authentication** (Portal Pelanggan & Portal Staf/Admin), serta siap untuk deployment Cloud multi-server di belakang **Load Balancer**.

</div>

---

## 📌 Tentang Proyek

Aplikasi **Gentlemen Barbershop** menyediakan sistem operasional dua arah:
1. **Portal Pelanggan (Customer):** Registrasi/login mandiri, reservasi jadwal potong rambut dengan pemilihan layanan, kapster, tanggal (WIB), slot jam otomatis maupun input jam manual (anti *double-booking*), halaman **Riwayat Pesanan** (`/customer/riwayat`) untuk pantau status/ubah jadwal/batalkan, serta tombol konfirmasi langsung ke WhatsApp resmi Barbershop.
2. **Portal Staf & Admin:** Dashboard omzet & peringatan stok menipis, manajemen antrean booking (konfirmasi, edit jadwal, selesaikan langsung ke kasir POS), **Kasir POS lengkap** dengan keranjang layanan & produk ritel (pengurangan stok atomik, Tunai/QRIS/Transfer, kembalian, cetak struk & kirim struk digital via WhatsApp), buku kontak pelanggan, katalog kapster & layanan, inventaris produk, dan laporan keuangan cetak PDF.

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|---|---|
| ✂️ **Booking Online & Anti Double-Booking** | Jam yang sudah dibooking untuk kapster tertentu otomatis disembunyikan; mendukung input jam manual (`09:00–21:00 WIB`) dengan pemblokiran bentrok real-time |
| 🧾 **Riwayat Pesanan Customer** | Halaman khusus `/customer/riwayat` untuk memantau status, filter pesanan, ubah jadwal, batalkan, dan konfirmasi via WhatsApp |
| 🛡️ **Otentikasi Dua Peran (Dual-Role)** | Pemisahan cookie HTTP-only antara Admin (`auth_token`) dan Customer (`customer_token`), dilengkapi rate limiting, security headers, Toast & Modal Konfirmasi UI |
| 🌐 **Bilingual (ID / EN)** | Pengubah bahasa instan dengan penyimpanan preferensi |
| 📊 **Dashboard Utama Admin** | Ringkasan omzet, antrean booking aktif, transaksi terbaru, dan peringatan stok produk menipis (`<= 5`) |
| 💰 **Kasir POS & Struk Digital** | Keranjang layanan + produk ritel, harga terverifikasi server, pengurangan stok atomik (aman multi-VM), cetak struk & kirim struk via WhatsApp |
| 💬 **Integrasi WhatsApp Resmi** | Tautan WhatsApp terformat rapi untuk konfirmasi booking, sapaan pelanggan, dan struk digital POS |
| 📋 **Laporan Keuangan & Cetak PDF** | Filter rentang tanggal, rekap omzet, dan tampilan siap cetak (`window.print`) |
| ☁️ **Cloud & Load Balancer Ready** | Health probe `/api/health` (cek DB `SELECT 1`), indikator footer `Served from: <hostname>`, dan konfigurasi cookie fleksibel untuk HTTP/HTTPS |

---

## 🔑 Portal Akses & Akun Awal (Hasil Seed)

| Portal | URL Path | Email Default (`seed.js`) | Password Default |
|---|---|---|---|
| **Beranda Publik** | `/` | *(Akses publik)* | - |
| **Login Pelanggan** | `/customer/login` | `customer@gmail.com` | `password` |
| **Registrasi Pelanggan** | `/customer/register` | *(Pendaftaran mandiri)* | - |
| **Login Staf & Admin** | `/admin/login` | `admin@admin.com` | `password` |

> **Catatan Keamanan:** Untuk deployment produksi publik, segera ubah kata sandi default akun seed dan gunakan `JWT_SECRET` yang acak dan kuat.

---

## 🛠️ Tech Stack

- **Fullstack Framework:** Next.js 15 (App Router, Server & Client Components)
- **Frontend UI:** React 19, Tailwind CSS 3, Lucide React Icons
- **Backend / API:** Node.js Runtime, Route Handlers (`app/api/*`)
- **Database & ORM:** PostgreSQL & Prisma ORM 5.x
- **Keamanan:** JSON Web Token (`jose` HS256), Password Hashing (`bcryptjs`), HTTP-Only Cookies, Security Headers
- **Bahasa:** TypeScript

---

## 🚀 Panduan Menjalankan Lokal

### 1. Klon Repositori & Instal Dependensi
```bash
git clone https://github.com/JunichiGetCode/Barbershop-TubesCC.git
cd Barbershop-TubesCC
npm install
```
*(Script `postinstall` otomatis menjalankan `prisma generate`.)*

### 2. Konfigurasi Environment (`.env`)
Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial PostgreSQL Anda:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/Barbershop?schema=public"
JWT_SECRET="ganti-dengan-secret-random-panjang-minimal-32-karakter"
SERVER_NAME="ws01"
COOKIE_SECURE="false"
PORT=3000
NEXT_PUBLIC_BARBERSHOP_WA="081275516335"
```

### 3. Push Skema & Seed Database PostgreSQL
Pastikan database PostgreSQL sudah tersedia (lokal maupun AWS RDS / Cloud DB), lalu jalankan:
```bash
npm run db:push
npm run db:seed
```

### 4. Jalankan Server Development atau Produksi
```bash
# Mode Development
npm run dev

# Mode Produksi
npm run build
npm start
```
Akses aplikasi di **http://localhost:3000**.

---

## ☁️ Panduan Deployment Cloud (2 Web Server + Load Balancer + PostgreSQL)

1. **Database Server Terpusat (PostgreSQL / AWS RDS):**
   - Buat database PostgreSQL dan buka akses port `5432` khusus dari Security Group / IP private kedua Web Server (`ws01` & `ws02`).
   - Jalankan `npm run db:push` dan `npm run db:seed` cukup sekali dari salah satu server.
2. **Konfigurasi `.env` di Kedua Web Server (`ws01` & `ws02`):**
   - **`DATABASE_URL`**: Wajib mengarah ke host PostgreSQL terpusat yang sama.
   - **`JWT_SECRET`**: Wajib **kuat dan SAMA PERSIS** di `ws01` dan `ws02` agar sesi login tetap valid saat Load Balancer mengalihkan trafik antar server.
   - **`SERVER_NAME`**: Isi berbeda pada tiap server (`ws01` pada VM 1, `ws02` pada VM 2) untuk membuktikan distribusi trafik di footer (`Served from: ws01` / `ws02`).
   - **`COOKIE_SECURE`**: Set `"false"` jika diakses via HTTP Port 80; ubah menjadi `"true"` jika sudah menggunakan HTTPS/SSL.
3. **Jalankan di Produksi (Nginx + PM2):**
   - Build & jalankan aplikasi pada port `3000` (misal `pm2 start npm --name barbershop -- start`), lalu arahkan Nginx reverse proxy dari port `80` ke `http://127.0.0.1:3000`.
4. **Load Balancer Health Check:**
   - Arahkan Target Group / Health Probe ke path **`/api/health`** (HTTP `200`, mengecek koneksi database `SELECT 1` tanpa memerlukan autentikasi).

---

## 📡 Daftar Endpoint REST API

### Health & Autentikasi
- `GET /api/health` — Health check Web Server & koneksi PostgreSQL (`200` / `503`)
- `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` — Autentikasi Admin
- `POST /api/customer/auth/login` · `POST /api/customer/auth/register` · `POST /api/customer/auth/logout` · `GET /api/customer/auth/me` — Autentikasi Customer

### Reservasi & Booking
- `GET /api/customer/options` — Katalog layanan, kapster, dan `bookedSlots` real-time per kapster & tanggal
- `GET, POST /api/customer/booking` & `PATCH, DELETE /api/customer/booking/[id]` — Booking & riwayat milik customer
- `GET /api/booking` & `PATCH, DELETE /api/booking/[id]` — Manajemen booking & konversi ke Kasir POS (Admin)

### Manajemen Kasir & Operasional (Admin)
- `GET, POST /api/pelanggan` & `PUT, DELETE /api/pelanggan/[id]` — CRUD Pelanggan
- `GET, POST /api/barber` & `PUT, DELETE /api/barber/[id]` — CRUD Kapster
- `GET, POST /api/layanan` & `PUT, DELETE /api/layanan/[id]` — CRUD Layanan
- `GET, POST /api/produk` & `PUT, DELETE /api/produk/[id]` — CRUD Produk Ritel
- `GET, POST /api/transaksi` & `PUT, DELETE /api/transaksi/[id]` — Transaksi Kasir POS
- `GET /api/dashboard` — Ringkasan metrik dashboard & peringatan stok
- `GET /api/laporan` — Rekapitulasi omzet dan laporan keuangan

---

<div align="center">
  Dibuat dengan Next.js 15, React 19, Node.js, Prisma ORM & PostgreSQL
</div>
