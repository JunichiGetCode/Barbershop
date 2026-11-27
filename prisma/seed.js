const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('password', 10);

  // 1. Seed Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@admin.com' },
    update: {},
    create: {
      name: 'Admin Barbershop',
      email: 'admin@admin.com',
      password: hashedPassword,
    },
  });
  console.log('Admin ready:', admin.email);

  // 2. Seed Customer Default
  const demoCustomer = await prisma.customer.upsert({
    where: { email: 'customer@gmail.com' },
    update: { nama: 'Fatih Rahman' },
    create: {
      nama: 'Fatih Rahman',
      email: 'customer@gmail.com',
      password: hashedPassword,
      no_hp: '081234567890',
    },
  });
  console.log('Customer Demo ready:', demoCustomer.email);

  // 3. Seed Layanan jika kosong
  let layananFirst = await prisma.layanan.findFirst();
  if (!layananFirst) {
    await prisma.layanan.createMany({
      data: [
        { nama: 'Gentleman Haircut + Wash', harga: 50000 },
        { nama: 'Beard Trim & Shave', harga: 30000 },
        { nama: 'Hair Coloring Premium', harga: 85000 },
        { nama: 'Kids Haircut', harga: 40000 },
        { nama: 'Hair Treatment & Creambath', harga: 60000 },
      ],
    });
    layananFirst = await prisma.layanan.findFirst();
    console.log('Seeded sample Layanan.');
  }

  // 4. Seed Barber jika kosong
  let barberFirst = await prisma.barber.findFirst();
  if (!barberFirst) {
    await prisma.barber.createMany({
      data: [
        { nama: 'Rian Pratama', pengalaman: '5 Tahun' },
        { nama: 'Dimas Setiawan', pengalaman: '3 Tahun' },
        { nama: 'Fajar Nugraha', pengalaman: '4 Tahun' },
      ],
    });
    barberFirst = await prisma.barber.findFirst();
    console.log('Seeded sample Barber.');
  }

  // 5. Seed Produk jika kosong
  const countProduk = await prisma.produk.count();
  if (countProduk === 0) {
    await prisma.produk.createMany({
      data: [
        { nama_produk: 'Pomade Strong Hold (Water Based)', harga: 65000, stok: 25 },
        { nama_produk: 'Matte Clay Natural Finish', harga: 75000, stok: 18 },
        { nama_produk: 'Beard Oil Organic 30ml', harga: 45000, stok: 14 },
        { nama_produk: 'Hair Tonic Anti Hairfall', harga: 55000, stok: 20 },
      ],
    });
    console.log('Seeded sample Produk.');
  }

  // 6. Seed Pelanggan jika kosong
  const countPelanggan = await prisma.pelanggan.count();
  if (countPelanggan === 0) {
    await prisma.pelanggan.createMany({
      data: [
        { nama: 'Budi Santoso', no_hp: '6281234567890' },
        { nama: 'Ahmad Fauzi', no_hp: '6285678901234' },
        { nama: 'Doni Prasetyo', no_hp: '6287712345678' },
      ],
    });
    console.log('Seeded sample Pelanggan.');
  }

  // 7. Seed Transaksi jika kosong
  const countTransaksi = await prisma.transaksi.count();
  if (countTransaksi === 0) {
    await prisma.transaksi.createMany({
      data: [
        {
          kode_transaksi: 'TRX-20261120-001',
          nama_pelanggan: 'Budi Santoso',
          barber_nama: 'Rian Pratama',
          rincian_item: 'Gentleman Haircut + Wash (x1)',
          metode_pembayaran: 'Tunai',
          uang_bayar: 50000,
          kembalian: 0,
          total_bayar: 50000,
        },
        {
          kode_transaksi: 'TRX-20261121-002',
          nama_pelanggan: 'Ahmad Fauzi',
          barber_nama: 'Dimas Setiawan',
          rincian_item: 'Gentleman Haircut + Wash (x1), Pomade Strong Hold (x1)',
          metode_pembayaran: 'QRIS',
          uang_bayar: 115000,
          kembalian: 0,
          total_bayar: 115000,
        },
        {
          kode_transaksi: 'TRX-20261122-003',
          nama_pelanggan: 'Pelanggan Umum',
          barber_nama: '-',
          rincian_item: 'Matte Clay Natural Finish (x1)',
          metode_pembayaran: 'Tunai',
          uang_bayar: 100000,
          kembalian: 25000,
          total_bayar: 75000,
        },
        {
          kode_transaksi: 'TRX-20261123-004',
          nama_pelanggan: 'Doni Prasetyo',
          barber_nama: 'Fajar Nugraha',
          rincian_item: 'Hair Treatment & Creambath (x1), Beard Trim & Shave (x1)',
          metode_pembayaran: 'Transfer',
          uang_bayar: 90000,
          kembalian: 0,
          total_bayar: 90000,
        },
      ],
    });
    console.log('Seeded sample Transaksi.');
  }

  // 8. Seed Sample Booking jika kosong
  const countBooking = await prisma.booking.count();
  if (countBooking === 0 && layananFirst && barberFirst) {
    await prisma.booking.create({
      data: {
        kode_booking: 'BKG-20261124-1001',
        customerId: demoCustomer.id,
        layananId: layananFirst.id,
        barberId: barberFirst.id,
        tanggal: '2026-11-24',
        jam: '14:00',
        catatan: 'Model undercut samping rapi + pomade styling',
        status: 'Dikonfirmasi',
      },
    });
    console.log('Seeded sample Booking.');
  }

  console.log('Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Error in seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
