'use client';

import React, { useState, useEffect } from 'react';
import { buildPosReceiptWaMessage, buildWhatsAppUrl } from '@/lib/whatsapp';
import {
  Receipt,
  Plus,
  Minus,
  Trash2,
  Search,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Scissors,
  Package,
  Printer,
  Pencil,
  MessageCircle,
  X,
} from 'lucide-react';

interface Layanan {
  id: number;
  nama: string;
  harga: number;
}

interface Produk {
  id: number;
  nama_produk: string;
  harga: number;
  stok: number;
}

interface Pelanggan {
  id: number;
  nama: string;
  no_hp: string;
}

interface Barber {
  id: number;
  nama: string;
  pengalaman: string;
}

interface CartItem {
  key: string;
  type: 'layanan' | 'produk';
  id: number;
  nama: string;
  harga: number;
  qty: number;
  maxStok?: number;
}

interface Transaksi {
  id: number;
  kode_transaksi: string;
  nama_pelanggan: string;
  barber_nama: string | null;
  rincian_item: string;
  metode_pembayaran: string;
  uang_bayar: number;
  kembalian: number;
  total_bayar: number;
  createdAt: string;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

function generateTrxCode() {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `TRX-${dateStr}-${randomNum}`;
}

export default function TransaksiPage() {
  const [data, setData] = useState<Transaksi[]>([]);
  const [layanans, setLayanans] = useState<Layanan[]>([]);
  const [produks, setProduks] = useState<Produk[]>([]);
  const [pelanggans, setPelanggans] = useState<Pelanggan[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catalogTab, setCatalogTab] = useState<'layanan' | 'produk'>('layanan');
  const [catalogSearch, setCatalogSearch] = useState('');

  // POS Cart & Checkout States
  const [kodeTransaksi, setKodeTransaksi] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [namaPelanggan, setNamaPelanggan] = useState('Pelanggan Umum');
  const [barberNama, setBarberNama] = useState('');
  const [metodePembayaran, setMetodePembayaran] = useState('Tunai');
  const [uangBayar, setUangBayar] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edit Modal States
  const [editItem, setEditItem] = useState<Transaksi | null>(null);
  const [editPelanggan, setEditPelanggan] = useState('');
  const [editBarber, setEditBarber] = useState('');
  const [editRincian, setEditRincian] = useState('');
  const [editMetode, setEditMetode] = useState('Tunai');
  const [editTotal, setEditTotal] = useState('');
  const [editBayar, setEditBayar] = useState('');
  const [updating, setUpdating] = useState(false);

  // Receipt Print Modal
  const [receiptItem, setReceiptItem] = useState<Transaksi | null>(null);
  const [receiptWaPhone, setReceiptWaPhone] = useState('');

  const openReceiptModal = (trx: Transaksi) => {
    setReceiptItem(trx);
    const matched = pelanggans.find(
      (p) => p.nama.toLowerCase().trim() === (trx.nama_pelanggan || '').toLowerCase().trim()
    );
    setReceiptWaPhone(matched?.no_hp || '');
  };

  // Notifications
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [trxRes, layRes, prdRes, pelRes, barRes] = await Promise.all([
        fetch('/api/transaksi'),
        fetch('/api/layanan'),
        fetch('/api/produk'),
        fetch('/api/pelanggan'),
        fetch('/api/barber'),
      ]);

      const [trxJson, layJson, prdJson, pelJson, barJson] = await Promise.all([
        trxRes.json(),
        layRes.json(),
        prdRes.json(),
        pelRes.json(),
        barRes.json(),
      ]);

      if (Array.isArray(trxJson)) setData(trxJson);
      if (Array.isArray(layJson)) setLayanans(layJson);
      if (Array.isArray(prdJson)) setProduks(prdJson);
      if (Array.isArray(pelJson)) setPelanggans(pelJson);
      if (Array.isArray(barJson)) {
        setBarbers(barJson);
        if (barJson.length > 0 && !barberNama) {
          setBarberNama(barJson[0].nama);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    setKodeTransaksi(generateTrxCode());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showAlert = (type: 'success' | 'error', message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4500);
  };

  const addToCart = (item: {
    type: 'layanan' | 'produk';
    id: number;
    nama: string;
    harga: number;
    maxStok?: number;
  }) => {
    const key = `${item.type}-${item.id}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        if (item.type === 'produk' && item.maxStok !== undefined && existing.qty >= item.maxStok) {
          showAlert('error', `Stok "${item.nama}" tersisa ${item.maxStok} unit`);
          return prev;
        }
        return prev.map((c) => (c.key === key ? { ...c, qty: c.qty + 1 } : c));
      }
      if (item.type === 'produk' && item.maxStok !== undefined && item.maxStok <= 0) {
        showAlert('error', `Stok "${item.nama}" sedang habis`);
        return prev;
      }
      return [...prev, { ...item, key, qty: 1 }];
    });
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.key !== key) return c;
          const nextQty = c.qty + delta;
          if (c.type === 'produk' && c.maxStok !== undefined && nextQty > c.maxStok) {
            showAlert('error', `Maksimal stok tersedia: ${c.maxStok} unit`);
            return c;
          }
          return { ...c, qty: nextQty };
        })
        .filter((c) => c.qty > 0)
    );
  };

  const totalTagihan = cart.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const nominalBayar =
    metodePembayaran !== 'Tunai'
      ? totalTagihan
      : uangBayar !== ''
      ? parseInt(uangBayar, 10) || 0
      : 0;
  const kembalian = Math.max(0, nominalBayar - totalTagihan);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      showAlert('error', 'Pilih minimal 1 layanan atau produk ke keranjang kasir');
      return;
    }

    const finalUangBayar = metodePembayaran === 'Tunai' ? nominalBayar : totalTagihan;
    if (finalUangBayar < totalTagihan) {
      showAlert('error', 'Uang pembayaran kurang dari total tagihan');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/transaksi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kode_transaksi: kodeTransaksi,
          nama_pelanggan: namaPelanggan || 'Pelanggan Umum',
          barber_nama: barberNama || '-',
          metode_pembayaran: metodePembayaran,
          uang_bayar: finalUangBayar,
          total_bayar: totalTagihan,
          items: cart.map((c) => ({
            type: c.type,
            id: c.id,
            nama: c.nama,
            harga: c.harga,
            qty: c.qty,
          })),
        }),
      });
      const result = await res.json();

      if (res.ok) {
        setCart([]);
        setUangBayar('');
        setNamaPelanggan('Pelanggan Umum');
        setKodeTransaksi(generateTrxCode());
        showAlert('success', `Transaksi ${result.kode_transaksi} berhasil diproses!`);
        openReceiptModal(result);
        fetchAll();
      } else {
        showAlert('error', result.error || 'Gagal menyimpan transaksi');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem saat memproses transaksi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (trx: Transaksi) => {
    setEditItem(trx);
    setEditPelanggan(trx.nama_pelanggan || 'Pelanggan Umum');
    setEditBarber(trx.barber_nama || '');
    setEditRincian(trx.rincian_item || '');
    setEditMetode(trx.metode_pembayaran || 'Tunai');
    setEditTotal(String(trx.total_bayar));
    setEditBayar(String(trx.uang_bayar || trx.total_bayar));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;

    try {
      setUpdating(true);
      const res = await fetch(`/api/transaksi/${editItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama_pelanggan: editPelanggan,
          barber_nama: editBarber,
          rincian_item: editRincian,
          metode_pembayaran: editMetode,
          total_bayar: editTotal,
          uang_bayar: editMetode === 'Tunai' ? editBayar : editTotal,
        }),
      });
      const result = await res.json();
      if (res.ok) {
        setEditItem(null);
        showAlert('success', 'Data transaksi berhasil diperbarui');
        fetchAll();
      } else {
        showAlert('error', result.error || 'Gagal memperbarui transaksi');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus riwayat transaksi ini?')) return;

    try {
      const res = await fetch(`/api/transaksi/${id}`, { method: 'DELETE' });
      if (res.ok) {
        showAlert('success', 'Data transaksi berhasil dihapus');
        fetchAll();
      } else {
        showAlert('error', 'Gagal menghapus transaksi');
      }
    } catch {
      showAlert('error', 'Terjadi kesalahan sistem');
    }
  };

  const filteredData = data.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.kode_transaksi.toLowerCase().includes(q) ||
      (item.nama_pelanggan || '').toLowerCase().includes(q) ||
      (item.rincian_item || '').toLowerCase().includes(q) ||
      (item.metode_pembayaran || '').toLowerCase().includes(q)
    );
  });

  const filteredLayanans = layanans.filter((l) =>
    l.nama.toLowerCase().includes(catalogSearch.toLowerCase())
  );
  const filteredProduks = produks.filter((p) =>
    p.nama_produk.toLowerCase().includes(catalogSearch.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-zinc-200/90 gap-4 no-print">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
            Kasir POS (Point of Sale)
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">
            Pilih paket layanan &amp; produk ritel, hitung pembayaran otomatis, dan cetak struk pelanggan.
          </p>
        </div>
      </div>

      {/* Alert Notification */}
      {alert && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-3 font-medium no-print ${
            alert.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
              : 'bg-red-50 text-red-800 border-red-300'
          }`}
        >
          {alert.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          )}
          <span>{alert.message}</span>
        </div>
      )}

      {/* Main POS Terminal Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start no-print">
        {/* Left: Catalog Picker (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCatalogTab('layanan')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  catalogTab === 'layanan'
                    ? 'bg-zinc-950 text-white shadow-xs'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                <Scissors className="w-4 h-4" />
                <span>Paket Layanan ({layanans.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setCatalogTab('produk')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  catalogTab === 'produk'
                    ? 'bg-zinc-950 text-white shadow-xs'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Produk Ritel ({produks.length})</span>
              </button>
            </div>

            <div className="relative w-full sm:w-52">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Cari item..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950"
              />
            </div>
          </div>

          {catalogTab === 'layanan' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {filteredLayanans.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() =>
                    addToCart({
                      type: 'layanan',
                      id: l.id,
                      nama: l.nama,
                      harga: l.harga,
                    })
                  }
                  className="p-4 rounded-xl border border-zinc-200 hover:border-zinc-950 bg-zinc-50/50 hover:bg-white text-left transition-all flex flex-col justify-between gap-3 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-zinc-950 text-sm sm:text-base">{l.nama}</span>
                    <span className="w-7 h-7 rounded-lg bg-zinc-100 group-hover:bg-zinc-950 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <Plus className="w-4 h-4" />
                    </span>
                  </div>
                  <span className="font-mono font-extrabold text-zinc-900 text-sm">
                    {formatRupiah(l.harga)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {filteredProduks.map((p) => {
                const habis = p.stok <= 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={habis}
                    onClick={() =>
                      addToCart({
                        type: 'produk',
                        id: p.id,
                        nama: p.nama_produk,
                        harga: p.harga,
                        maxStok: p.stok,
                      })
                    }
                    className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 group ${
                      habis
                        ? 'border-zinc-200 bg-zinc-100 opacity-60 cursor-not-allowed'
                        : 'border-zinc-200 hover:border-zinc-950 bg-zinc-50/50 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-zinc-950 text-sm sm:text-base">
                        {p.nama_produk}
                      </span>
                      <span className="w-7 h-7 rounded-lg bg-zinc-100 group-hover:bg-zinc-950 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                        <Plus className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-extrabold text-zinc-900 text-sm">
                        {formatRupiah(p.harga)}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          habis ? 'bg-red-100 text-red-700' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {habis ? 'Stok Habis' : `Stok: ${p.stok}`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: POS Checkout Cart (5 cols) */}
        <form
          onSubmit={handleCheckout}
          className="lg:col-span-5 bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-zinc-950" />
              <h2 className="font-bold text-zinc-950 text-base">Keranjang Kasir</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-bold text-zinc-600">{kodeTransaksi}</span>
              <button
                type="button"
                onClick={() => setKodeTransaksi(generateTrxCode())}
                title="Generate kode baru"
                className="p-1 text-zinc-400 hover:text-zinc-950"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Pelanggan & Barber Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div>
              <label className="block font-semibold text-zinc-700 mb-1">Pelanggan</label>
              <input
                list="daftar-pelanggan"
                type="text"
                value={namaPelanggan}
                onChange={(e) => setNamaPelanggan(e.target.value)}
                placeholder="Pelanggan Umum"
                className="w-full px-3 py-2 border border-zinc-300 rounded-xl text-sm focus:outline-none focus:border-zinc-950"
              />
              <datalist id="daftar-pelanggan">
                <option value="Pelanggan Umum" />
                {pelanggans.map((pel) => (
                  <option key={pel.id} value={pel.nama} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 mb-1">Kapster / Barber</label>
              <select
                value={barberNama}
                onChange={(e) => setBarberNama(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-300 rounded-xl text-sm bg-white focus:outline-none focus:border-zinc-950"
              >
                <option value="-">- Tanpa Kapster (Beli Produk) -</option>
                {barbers.map((b) => (
                  <option key={b.id} value={b.nama}>
                    {b.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Cart Items */}
          <div>
            {cart.length > 0 && (
              <div className="flex items-center justify-between mb-1.5 text-xs">
                <span className="font-semibold text-zinc-500">{cart.length} jenis item dipilih</span>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setUangBayar('');
                  }}
                  className="text-red-600 hover:underline font-semibold"
                >
                  Kosongkan Keranjang
                </button>
              </div>
            )}
            <div className="border border-zinc-200 rounded-xl divide-y divide-zinc-100 max-h-56 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="py-10 text-center text-xs sm:text-sm text-zinc-400">
                  Belum ada item dipilih. Klik layanan atau produk di sebelah kiri.
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.key} className="p-3 flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <div className="font-bold text-zinc-950 truncate">{item.nama}</div>
                      <div className="text-xs font-mono text-zinc-500">
                        {formatRupiah(item.harga)} x {item.qty}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, -1)}
                        className="w-7 h-7 rounded-lg border border-zinc-200 hover:bg-zinc-100 flex items-center justify-center"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center font-mono font-bold text-xs">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, 1)}
                        className="w-7 h-7 rounded-lg border border-zinc-200 hover:bg-zinc-100 flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-zinc-700 mb-1.5">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Tunai', 'QRIS', 'Transfer'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetodePembayaran(m)}
                  className={`py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
                    metodePembayaran === m
                      ? 'bg-zinc-950 text-white border-zinc-950'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {metodePembayaran === 'Tunai' && (
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-zinc-700 mb-1.5">
                Uang Tunai Diterima (Rp)
              </label>
              <input
                type="number"
                min="0"
                value={uangBayar}
                onChange={(e) => setUangBayar(e.target.value)}
                placeholder={String(totalTagihan || 0)}
                className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl font-mono font-bold text-sm focus:outline-none focus:border-zinc-950"
              />
              {totalTagihan > 0 && (
                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setUangBayar(String(totalTagihan))}
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold text-zinc-800"
                  >
                    Uang Pas
                  </button>
                  {[50000, 100000, 200000].map((nom) => (
                    <button
                      key={nom}
                      type="button"
                      onClick={() => setUangBayar(String(nom))}
                      className="px-2.5 py-1 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-mono font-semibold text-zinc-800"
                    >
                      {nom / 1000}rb
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Totals Box */}
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-zinc-600 font-medium">Total Tagihan</span>
              <span className="font-mono font-extrabold text-lg text-zinc-950">
                {formatRupiah(totalTagihan)}
              </span>
            </div>
            {metodePembayaran === 'Tunai' && totalTagihan > 0 && (
              <div className="flex items-center justify-between pt-2 border-t border-zinc-200/80 text-xs sm:text-sm">
                <span className="text-zinc-600 font-medium">
                  {nominalBayar < totalTagihan ? 'Kurang Bayar' : 'Kembalian'}
                </span>
                <span
                  className={`font-mono font-bold ${
                    nominalBayar < totalTagihan ? 'text-red-600' : 'text-emerald-700'
                  }`}
                >
                  {nominalBayar < totalTagihan
                    ? formatRupiah(totalTagihan - nominalBayar)
                    : formatRupiah(kembalian)}
                </span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={
              submitting ||
              cart.length === 0 ||
              (metodePembayaran === 'Tunai' && nominalBayar < totalTagihan)
            }
            className="w-full py-3.5 px-5 bg-zinc-950 hover:bg-zinc-800 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm text-sm sm:text-base"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Receipt className="w-4 h-4" />
                <span>Proses Pembayaran &amp; Simpan</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Transaction History Table (CRUD) */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden no-print">
        <div className="p-5 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
          <div>
            <h2 className="font-bold text-zinc-950 text-base">Riwayat Transaksi Kasir</h2>
            <span className="text-xs text-zinc-500">
              Total tercatat: <strong className="text-zinc-900">{filteredData.length} Struk</strong>
            </span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode, pelanggan, item..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-950 focus:bg-white transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[820px]">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50 text-zinc-600 font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-5">Kode / Waktu</th>
                <th className="py-4 px-5">Pelanggan &amp; Kapster</th>
                <th className="py-4 px-5">Rincian Layanan / Produk</th>
                <th className="py-4 px-5">Metode</th>
                <th className="py-4 px-5 text-right">Total Bayar</th>
                <th className="py-4 px-5 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-950 mx-auto mb-2" />
                    Memuat data transaksi...
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-zinc-400">
                    Belum ada transaksi yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-mono font-bold text-zinc-950 text-sm">
                        {item.kode_transaksi}
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        {formatDate(item.createdAt)}
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-zinc-900">{item.nama_pelanggan}</div>
                      {item.barber_nama && item.barber_nama !== '-' && (
                        <div className="text-xs text-zinc-500">Kapster: {item.barber_nama}</div>
                      )}
                    </td>
                    <td className="py-4 px-5 max-w-xs">
                      <div className="text-zinc-700 text-xs sm:text-sm break-words">
                        {item.rincian_item || '-'}
                      </div>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-800 font-semibold text-xs">
                        {item.metode_pembayaran || 'Tunai'}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right font-extrabold text-zinc-950 font-mono whitespace-nowrap">
                      {formatRupiah(item.total_bayar)}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <button
                          onClick={() => openReceiptModal(item)}
                          title="Lihat / Cetak Struk"
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-800 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Struk</span>
                        </button>
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-zinc-700 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="px-2.5 py-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-lg p-6 sm:p-7 shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-100">
              <div>
                <h3 className="text-lg font-bold text-zinc-950">Edit Transaksi Kasir</h3>
                <p className="text-xs font-mono text-zinc-500">{editItem.kode_transaksi}</p>
              </div>
              <button
                onClick={() => setEditItem(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Nama Pelanggan</label>
                  <input
                    type="text"
                    required
                    value={editPelanggan}
                    onChange={(e) => setEditPelanggan(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Kapster</label>
                  <input
                    type="text"
                    value={editBarber}
                    onChange={(e) => setEditBarber(e.target.value)}
                    placeholder="Nama kapster / -"
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-950"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Rincian Item</label>
                <input
                  type="text"
                  required
                  value={editRincian}
                  onChange={(e) => setEditRincian(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Metode</label>
                  <select
                    value={editMetode}
                    onChange={(e) => setEditMetode(e.target.value)}
                    className="w-full px-3 py-2.5 border border-zinc-300 rounded-xl bg-white focus:outline-none focus:border-zinc-950"
                  >
                    <option value="Tunai">Tunai</option>
                    <option value="QRIS">QRIS</option>
                    <option value="Transfer">Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Total Tagihan</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editTotal}
                    onChange={(e) => setEditTotal(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl font-mono font-bold focus:outline-none focus:border-zinc-950"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-700 mb-1">Uang Diterima</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editBayar}
                    onChange={(e) => setEditBayar(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-300 rounded-xl font-mono font-bold focus:outline-none focus:border-zinc-950"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-300 text-zinc-700 font-semibold hover:bg-zinc-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-bold disabled:opacity-50"
                >
                  {updating ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Print Modal */}
      {receiptItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-sm p-6 shadow-xl">
            <div className="text-center border-b border-dashed border-zinc-300 pb-4 mb-4">
              <div className="text-xl mb-1">💈</div>
              <h3 className="font-extrabold text-zinc-950 text-base">GENTLEMEN BARBERSHOP</h3>
              <p className="text-xs text-zinc-500">Bukti Pembayaran Kasir POS</p>
              <p className="text-xs font-mono text-zinc-600 mt-1">{receiptItem.kode_transaksi}</p>
            </div>

            <div className="space-y-2 text-xs font-mono border-b border-dashed border-zinc-300 pb-4 mb-4">
              <div className="flex justify-between">
                <span className="text-zinc-500">Waktu:</span>
                <span className="text-zinc-900">{formatDate(receiptItem.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Pelanggan:</span>
                <span className="text-zinc-900 font-bold">{receiptItem.nama_pelanggan}</span>
              </div>
              {receiptItem.barber_nama && receiptItem.barber_nama !== '-' && (
                <div className="flex justify-between">
                  <span className="text-zinc-500">Kapster:</span>
                  <span className="text-zinc-900">{receiptItem.barber_nama}</span>
                </div>
              )}
              <div className="pt-2 border-t border-zinc-100">
                <span className="text-zinc-500 block mb-1">Item:</span>
                <span className="text-zinc-900 font-semibold block leading-relaxed">
                  {receiptItem.rincian_item}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs font-mono mb-6">
              <div className="flex justify-between text-sm font-extrabold text-zinc-950">
                <span>TOTAL:</span>
                <span>{formatRupiah(receiptItem.total_bayar)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Metode ({receiptItem.metode_pembayaran}):</span>
                <span>{formatRupiah(receiptItem.uang_bayar || receiptItem.total_bayar)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Kembalian:</span>
                <span>{formatRupiah(receiptItem.kembalian || 0)}</span>
              </div>
            </div>

            {/* Kirim Struk ke WhatsApp */}
            <div className="pt-4 border-t border-zinc-100 mb-4 space-y-2 no-print">
              <label className="block text-xs font-semibold text-zinc-600">
                Kirim Struk Digital via WhatsApp
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="tel"
                  value={receiptWaPhone}
                  onChange={(e) => setReceiptWaPhone(e.target.value)}
                  placeholder="No. WA (contoh: 0812xxxx)"
                  className="flex-1 min-w-0 px-3 py-2 text-xs font-mono border border-zinc-300 rounded-xl focus:outline-none focus:border-zinc-950"
                />
                <a
                  href={
                    receiptWaPhone.trim()
                      ? buildWhatsAppUrl(receiptWaPhone, buildPosReceiptWaMessage(receiptItem))
                      : '#'
                  }
                  target={receiptWaPhone.trim() ? '_blank' : undefined}
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (!receiptWaPhone.trim()) {
                      e.preventDefault();
                      showAlert('error', 'Masukkan nomor WhatsApp pelanggan terlebih dahulu');
                    }
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                    receiptWaPhone.trim()
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                  }`}
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Kirim WA</span>
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => setReceiptItem(null)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-300 text-zinc-700 text-xs font-bold hover:bg-zinc-50"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Struk</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
