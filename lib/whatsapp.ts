export const BARBERSHOP_WA_DISPLAY = '0812-7551-6335';
export const BARBERSHOP_WA_NUMBER =
  process.env.NEXT_PUBLIC_BARBERSHOP_WA || '081275516335';

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Membersihkan nomor HP (hapus +, spasi, tanda hubung, kurung)
 * dan konversi format lokal Indonesia (08xxx -> 628xxx) untuk wa.me
 */
export function formatWhatsAppPhone(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return '62' + digits.slice(1);
  }
  if (digits.startsWith('8')) {
    return '62' + digits;
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const cleanPhone = formatWhatsAppPhone(phone);
  if (!cleanPhone) return '#';
  if (!message) return `https://wa.me/${cleanPhone}`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildBarbershopContactUrl(lang: 'id' | 'en', customMessage?: string): string {
  const defaultMsg =
    lang === 'id'
      ? 'Halo Gentlemen Barbershop, saya ingin bertanya mengenai layanan atau reservasi potong rambut.'
      : 'Hello Gentlemen Barbershop, I would like to inquire about haircut services or booking.';
  return buildWhatsAppUrl(BARBERSHOP_WA_NUMBER, customMessage || defaultMsg);
}

export function buildCustomerBookingWaMessage(
  booking: {
    kode_booking: string;
    tanggal: string;
    jam: string;
    status: string;
    layanan?: { nama: string; harga: number };
    barber?: { nama: string };
  },
  lang: 'id' | 'en'
): string {
  if (lang === 'en') {
    return [
      'Hello Gentlemen Barbershop,',
      `I would like to confirm my booking (${booking.kode_booking}):`,
      `• Service: ${booking.layanan?.nama || '-'} (${formatRupiah(booking.layanan?.harga || 0)})`,
      `• Barber: ${booking.barber?.nama || '-'}`,
      `• Schedule: ${booking.tanggal} at ${booking.jam} WIB`,
      `• Current Status: ${booking.status}`,
      '',
      'Thank you!',
    ].join('\n');
  }

  return [
    'Halo Gentlemen Barbershop,',
    `Saya ingin menanyakan / mengonfirmasi reservasi saya:`,
    `• Kode Booking: ${booking.kode_booking}`,
    `• Layanan: ${booking.layanan?.nama || '-'} (${formatRupiah(booking.layanan?.harga || 0)})`,
    `• Kapster: ${booking.barber?.nama || '-'}`,
    `• Jadwal: ${booking.tanggal} pukul ${booking.jam} WIB`,
    `• Status Saat Ini: ${booking.status}`,
    '',
    'Terima kasih!',
  ].join('\n');
}

export function buildAdminBookingWaMessage(booking: {
  kode_booking: string;
  tanggal: string;
  jam: string;
  status: string;
  customer: { nama: string };
  layanan: { nama: string; harga: number };
  barber: { nama: string };
}): string {
  const statusNote =
    booking.status === 'Dikonfirmasi'
      ? 'Jadwal Anda telah *DIKONFIRMASI*. Harap datang 5–10 menit sebelum jadwal dimulai.'
      : booking.status === 'Selesai'
      ? 'Terima kasih telah berkunjung ke Gentlemen Barbershop! Sampai jumpa di kunjungan berikutnya.'
      : booking.status === 'Dibatalkan'
      ? 'Mohon maaf, reservasi ini berstatus *DIBATALKAN*. Silakan hubungi kami untuk penjadwalan ulang.'
      : 'Reservasi Anda sudah kami terima dan sedang kami proses.';

  return [
    `Halo Kak *${booking.customer.nama}* 👋`,
    `Berikut informasi reservasi Anda di *Gentlemen Barbershop*:`,
    '',
    `• Kode Booking: *${booking.kode_booking}*`,
    `• Layanan: ${booking.layanan.nama} (${formatRupiah(booking.layanan.harga)})`,
    `• Kapster: ${booking.barber.nama}`,
    `• Jadwal: ${booking.tanggal} pukul ${booking.jam} WIB`,
    `• Status: *${booking.status}*`,
    '',
    statusNote,
  ].join('\n');
}

export function buildPosReceiptWaMessage(trx: {
  kode_transaksi: string;
  nama_pelanggan: string;
  barber_nama: string | null;
  rincian_item: string;
  metode_pembayaran: string;
  uang_bayar: number;
  kembalian: number;
  total_bayar: number;
  createdAt: string;
}): string {
  const waktu = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(trx.createdAt));

  return [
    '*STRUK DIGITAL — GENTLEMEN BARBERSHOP* 💈',
    '--------------------------------',
    `Kode: ${trx.kode_transaksi}`,
    `Waktu: ${waktu}`,
    `Pelanggan: ${trx.nama_pelanggan}`,
    ...(trx.barber_nama && trx.barber_nama !== '-' ? [`Kapster: ${trx.barber_nama}`] : []),
    '--------------------------------',
    `Rincian: ${trx.rincian_item}`,
    '--------------------------------',
    `*TOTAL: ${formatRupiah(trx.total_bayar)}*`,
    `Metode (${trx.metode_pembayaran}): ${formatRupiah(trx.uang_bayar || trx.total_bayar)}`,
    `Kembalian: ${formatRupiah(trx.kembalian || 0)}`,
    '--------------------------------',
    'Terima kasih atas kunjungan Anda!',
    `WhatsApp Barbershop: ${BARBERSHOP_WA_DISPLAY}`,
  ].join('\n');
}
