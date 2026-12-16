# SteamGo — Sistem Informasi Jasa Setrika Uap

Dokumentasi **PRD**, **Design System**, dan **prototipe frontend interaktif** untuk **SteamGo** — Sistem Informasi Jasa Setrika Uap skala mikro-kecil berbasis layanan antar-jemput dengan penjadwalan mandiri, optimasi rute kurir, kalkulasi tagihan otomatis, dan pembayaran digital *pass-through*.

- **Penyusun:** Muhammad Fakhir Andito (`124250078`)
- **Mata Kuliah:** Rancang Kebutuhan Perangkat Lunak (RKPL)
- **Versi PRD:** `1.2` (Tersinkronisasi 20 Layar Figma & Evaluasi EAS Tugas 2)

---

## Fitur Utama (Multi-Role)

Seluruh peran berbagi *state* reaktif secara *real-time* melalui `SteamGoContext`, sehingga alur *end-to-end* dapat diuji langsung dalam satu sesi demonstrasi.

### 1. Portal Login & Demo Role Switcher (`FR-00`, `FR-00B`)
- Form masuk berbasis peran (**Pelanggan**, **Kurir**, **Pemilik / Admin**) dengan validasi kredensial kosong/salah (`FR-00`).
- **Demo Role Switcher** (`FR-00B`) untuk berpindah peran dalam 1 klik tanpa memutus sesi pengujian.
- Tombol **Logout** pada setiap peran untuk kembali ke portal masuk (`NFR-04`).

### 2. Pelanggan — Mobile View (`UC-01`, `UC-05`)
- **Beranda:** Ringkasan tarif aktif, jam operasional (`10.00–19.00 WIB`), estimasi layanan (`<= 5 jam`), dan progres status pesanan aktif.
- **Buat Pesanan Baru (Maks. 3 Langkah — `NFR-01`):** Pemilih **Slot Penjemputan (`slotJemput`)** dan **Slot Pengantaran (`slotAntar`)** terpisah (`BR-1.1`, `DEF-003`, termasuk penanganan slot penuh), input alamat jemput/antar, dan konfirmasi tarif flat tanpa *surcharge* jenis kain (`BR-2.1`).
- **Lacak Pesanan & Ubah Jadwal (`FR-20`):** *Timeline* 8 tahap `StatusPesanan` (`BARU` → `SELESAI`), tombol ubah jadwal terkunci otomatis saat kurir `DALAM_PERJALANAN` (`BR-1.2`), serta tombol E-Invoice berstatus *disabled* sebelum `MENUNGGU_PEMBAYARAN` (`DEF-004`).
- **E-Invoice & Pembayaran Digital (`FR-14`, `FR-15`):** Pilihan `QRIS`, `Transfer Bank`, dan `e-Wallet` (*pass-through*, non-tunai) beserta simulasi gagal bayar (`BR-4.1`).
- **Notifikasi Status (`FR-8`, `FR-13`, `FR-22`):** Pembaruan otomatis saat pakaian dijemput, diproses, tagihan terbit, hingga siap diantar.

### 3. Kurir — Mobile View (`UC-02`, `UC-05`)
- **Daftar Tugas & Rute Teroptimasi (`FR-5`, `FR-6`):** Filter tugas (`Semua`, `Jemput`, `Antar`), peta rute terurut berdasarkan jarak terdekat, serta *toggle* status `TERSEDIA` / `DALAM_PERJALANAN`.
- **Gate Pembayaran (`FR-16`, `BR-4.1`):** Pesanan berstatus `MENUNGGU_PEMBAYARAN` tertahan otomatis dan tidak muncul di rute pengantaran sebelum `LUNAS`.
- **Scan QR / Input ID Tas (`FR-7`, `BR-1.3`):** Verifikasi tas pakaian sebelum mengubah status menjadi `DIJEMPUT`; QR tidak valid ditolak otomatis.
- **Konfirmasi Pengantaran (`FR-17`, `EV-07`):** Penyelesaian pengantaran non-COD ke status `SELESAI` dan riwayat tugas kurir.

### 4. Pemilik / Admin — Web Dashboard (`UC-03`, `UC-04`, `UC-06`)
Seluruh 5 menu sidebar dan tombol aksi cepat aktif:
- **Dashboard & Laporan (`FR-19`):** Ringkasan KPI harian, filter antrean pesanan aktif, grafik pendapatan 7 hari, dan riwayat tutup buku.
- **Antrean Penyetrikaan (`UC-03`, `FR-9`, `FR-22`):** Transisi status `DIJEMPUT` → `DIPROSES` yang langsung mengirim notifikasi ke pelanggan.
- **Timbang & E-Invoice (`UC-04`, `FR-10`–`FR-13`):** Input berat bersih (`> 0 kg`), kalkulasi otomatis `beratKg × tarifPerKg` (`BR-3.1`), pratinjau E-Invoice, dan penerbitan tagihan ke status `MENUNGGU_PEMBAYARAN`.
- **Kelola Tarif Dasar (`FR-21`, `CLS-05`):** Pembaruan tarif dasar per kg (`TarifDasar.perbarui()`) beserta log riwayat tarif.
- **Arsip Tutup Buku (`UC-06`, `FR-18`, `BR-5.1`):** Riwayat tutup buku otomatis `23:59 WIB` (termasuk hari tanpa transaksi bernilai `Rp 0`), detail transaksi lunas per tanggal, dan simulasi tutup buku langsung.

---

## Tech Stack

- **Framework:** React 19 + Vite 6
- **Styling:** Tailwind CSS v4 (*Warm Sand Glassmorphic* sesuai [`DESIGN.md`](./DESIGN.md))
- **Tipografi:** Google Fonts **Raleway** (heading) & **DM Sans** (body & *tracked uppercase*)
- **Ikon:** `@iconify/react` (Solar Icon Set)

---

## Struktur Proyek

```text
SteamGo/
├── PRD.md                     # Product Requirements Document (Versi 1.2)
├── DESIGN.md                  # Design System Warm Sand Glassmorphic
├── index.html                 # Entry HTML & Google Fonts (Raleway, DM Sans)
├── package.json               # Dependensi & skrip Vite
├── vite.config.js             # Konfigurasi Vite + Tailwind CSS v4
├── public/
│   └── images/                # Aset foto editorial golden-hour
│       ├── hero-steam-linen.jpg
│       ├── linen-bag-qr.jpg
│       └── folded-linen-stack.jpg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css              # Token warna, glassmorphism, & tipografi
    ├── context/
    │   └── SteamGoContext.jsx # State domain (CLS-01..10) & aturan bisnis (BR-1.1..5.1)
    └── components/
        ├── LoginPortal.jsx    # Halaman Login & Demo Role Switcher (FR-00, FR-00B)
        ├── RoleSwitcherBar.jsx# Bar pindah peran cepat lintas sesi
        ├── PelangganApp.jsx   # Antarmuka mobile Pelanggan
        ├── KurirApp.jsx       # Antarmuka mobile Kurir
        └── AdminDashboard.jsx # Antarmuka web Pemilik / Admin
```

---

## Cara Menjalankan Lokal

Pastikan **Node.js** (`>= 18`) dan **npm** sudah terpasang.

1. **Instal dependensi:**
   ```bash
   npm install
   ```
2. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
3. **Build produksi:**
   ```bash
   npm run build
   ```
4. **Pratinjau hasil build:**
   ```bash
   npm run preview
   ```

---

## Cakupan Pengujian (Acuan EAS Tugas 2)

Prototipe mendukung pengujian langsung untuk seluruh skenario pada [`PRD.md`](./PRD.md):
- **Happy Path:** Login (`FR-00`) → Buat pesanan 3 langkah (`UC-01`) → Scan QR valid (`TC-03`) → Mulai setrika (`FR-9`) → Timbang `3,5 kg × Rp 5.000 = Rp 17.500` (`TC-04`) → Bayar non-tunai → Selesai antar → Tutup buku (`TC-06`).
- **Negative & Validation Testing:** Login kosong/salah (`FR-00`), pesan pukul `19.30 WIB` ditolak (`TC-01` / `BR-1.1`), ubah jadwal dikunci saat kurir `DALAM_PERJALANAN` (`TC-02` / `BR-1.2`), QR tidak valid (`BR-1.3`), berat `<= 0 kg` ditolak (`FR-10`), gagal bayar mempertahankan `MENUNGGU_PEMBAYARAN` (`BR-4.1`), dan rute antar tertahan sebelum `LUNAS` (`TC-05`).
- **Alternative Flow:** Slot penuh meminta pilih slot lain dan simulasi hari tanpa transaksi menghasilkan laporan tutup buku `Rp 0` (`FR-18`).
