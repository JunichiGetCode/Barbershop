# 📜 Anti-AI-Slop Design Guidelines & UI Manifesto
### Proyek: Barbershop Management & Editorial Showcase

Dokumen ini memuat aturan desain ketat (*design guardrails*) untuk mengeliminasi formula klise kecerdasan buatan (*AI UI Slop*) dan menggantinya dengan antarmuka yang memiliki karakter nyata, berjiwa kriya (*artisan craft*), tipografi ekspresif, dan tata letak editorial yang fungsional.

---

## 🚫 1. Hal yang Diharamkan (The "AI Slop" Anti-Patterns)

1. **Banned Gradients & Neon Glows**:
   - ❌ Tidak ada *purple-cyan-indigo mesh gradient* murahan.
   - ❌ Tidak ada bola blur melayang di latar belakang (`bg-gold/10 blur-[120px]` atau *glowing background orbs*).
   - ❌ Tidak ada efek *glassmorphism* berlebihan di mana semua kartu menjadi transparan buram (`backdrop-blur-xl bg-white/5`).
   - ❌ Tidak ada *multi-stop gradient* pada tombol teks atau border.

2. **Banned Layout Clichés**:
   - ❌ Tidak ada pola seragam: *Header di tengah + 3 kartu rounded-2xl identik dengan icon dalam kotak berwarna*.
   - ❌ Tidak ada kartu dengan *soft blurry drop-shadow* (`shadow-2xl shadow-indigo-500/20`).
   - ❌ Hindari simetri kaku yang membosankan tanpa ritme visual.

3. **Banned AI Copywriting**:
   - ❌ Hilangkan kata-kata klise: *"Unleash"*, *"Seamlessly"*, *"Elevate"*, *"Supercharge"*, *"Transform your experience"*, *"Seni klasik bertemu modernitas"*.
   - ❌ Hindari angka statistik palsu yang tidak masuk akal (*"99.9% Kepuasan Pelanggan"*). Gunakan informasi faktual dan teknis.

---

## ✨ 2. Karakter Desain Pengganti (The Heritage Craft & Editorial Direction)

### A. Palet Warna (The Heritage Palette)
Menghadirkan nuansa atelier barbershop premium—kayu mahoni tua, kulit vintage, kertas koran cetak, dan tembaga hangat.
- **Espresso Dark**: `#121110` / `#1a1816` (Latar gelap yang hangat, bukan hitam pekat dingin `#000000`).
- **Warm Canvas / Bone**: `#f8f6f0` / `#efebe2` (Latar terang bernuansa kertas arsip/linen alami).
- **Amber Ochre & Brass**: `#c07c39` / `#d49b55` / `#935a26` (Aksen hangat berkelas tanpa gradien norak).
- **Ink & Charcoal**: `#1c1917` (Teks kontras tinggi dan border tegas).
- **Crisp Structural Rules**: Border setebal 1px tegas (`border-stone-800` pada tema gelap, `border-stone-300` pada tema terang).

### B. Tipografi Editorial Berkarakter
- **Display & Headings**: *Playfair Display* / *Cinzel* (Serif berwibawa, tajam, dan memiliki ketebalan visual berkelas).
- **Body & Interface**: *Plus Jakarta Sans* (Sans-serif humanis yang bersih dan mudah dibaca).
- **Data & Microcopy**: *Space Mono* / *JetBrains Mono* (Monospace utilitarian untuk kode transaksi, harga Rupiah, dan status kuantitas).

### C. Struktur Layout & Komponen
- **Asymmetric Layouts**: Grid editorial dinamis, pembatas garis tipis tegas (*grid lines*), pemisahan modul yang terarah.
- **Tactile Details**:
  - Nota/Struk kasir dengan border perforasi halus.
  - Badge status tegas dengan border monokrom/ochre, bukan pill gradient.
  - Tombol dengan kontras solid, mikro-hover tajam, dan bayangan *offset* terukur.

---

## 🛠️ 3. Implementasi Kode
Setiap komponen dan halaman yang dibangun harus mematuhi token yang didefinisikan dalam `tailwind.config.ts` dan styling modular pada `app/globals.css`.
