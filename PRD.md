# Product Requirements Document (PRD) — SteamGo

| Informasi | Detail |
| :--- | :--- |
| **Proyek** | SteamGo — Sistem Informasi Jasa Setrika Uap |
| **Penyusun** | Muhammad Fakhir Andito (124250078) |
| **Mata Kuliah** | Rancang Kebutuhan Perangkat Lunak (RKPL) |
| **Versi** | 1.1 |

## 1. Ringkasan Produk & Latar Belakang

**SteamGo** adalah sistem informasi operasional untuk usaha jasa setrika uap skala mikro-kecil (volume rata-rata 10–15 pesanan per minggu, jam operasional 10.00–19.00 WIB, dengan layanan antar-jemput).

### Permasalahan Saat Ini (As-Is)

- **Pemesanan & penjadwalan manual:** Seluruh koordinasi pesanan dan negosiasi jadwal dilakukan via chat WhatsApp bolak-balik (15–30 menit/pesanan), rawan tumpang tindih, dan pelanggan sering mengubah jadwal mendadak.
- **Inefisiensi rute kurir:** Tidak ada pemetaan rute penjemputan/pengantaran, sehingga kurir menempuh jalur tidak efisien (30–90 menit/pesanan).
- **Bottleneck penimbangan & hitung harga:** Pemilik menimbang pakaian secara manual, rawan lupa berat pakaian dan salah hitung harga di nota kertas (5–15 menit/pesanan).
- **Minim visibilitas status & rekap manual:** Pemilik harus membalas pertanyaan status via WhatsApp sepanjang hari dan merekap nota fisik secara manual (20–45 menit/hari).

### Tujuan Produk & Target KPI (To-Be)

| Indikator Kinerja (KPI) | Baseline (As-Is) | Target (To-Be) |
| :--- | :--- | :--- |
| Waktu siklus pesanan end-to-end | 3,5–9,25 jam/pesanan | <= 5 jam/pesanan |
| Waktu konfirmasi & penjadwalan | 15–30 menit/pesanan | <= 5 menit/pesanan |
| Waktu penimbangan & hitung harga | 5–15 menit/pesanan | <= 2 menit/pesanan |
| Kesalahan penghitungan harga | > 1 kasus/bulan | 0 kasus/bulan |
| Waktu rekapitulasi harian | 20–45 menit/hari | <= 5 menit/hari |
| Ketepatan waktu pengantaran | ~70% | >= 95% |
| Jumlah pengiriman per trip kurir | 1–2 pesanan/trip | >= 3 pesanan/trip |

## 2. Batasan Sistem (System Boundaries)

- **Platform Utama:** Aplikasi mobile (Android >= 8.0 Oreo, iOS >= 13) untuk Pelanggan dan Kurir; dashboard web untuk Pemilik/Admin guna pengelolaan pesanan dan analisis laporan.
- **Skala Infrastruktur:** Dioptimalkan untuk skala mikro-kecil (puluhan hingga ratusan transaksi per minggu) tanpa kompleksitas arsitektur enterprise.
- **Perantara Pembayaran:** Sistem tidak bertindak sebagai e-wallet penyimpan saldo, melainkan terintegrasi *pass-through* dengan layanan Payment Gateway pihak ketiga (Transfer Bank, QRIS, e-Wallet).
- **Ketersediaan 24/7 vs Jam Operasional:** Server aplikasi aktif 24 jam (uptime >= 99%) agar pelanggan dapat melihat status atau melakukan reservasi, namun slot penjemputan/pengantaran hanya valid pada jam operasional 10.00–19.00 WIB.
- **Di Luar Cakupan (Out of Scope v1.0):** Pembelian/manajemen stok bahan baku (gas LPG, air murni, pewangi), pembayaran tunai di tempat (COD), serta pembedaan tarif per jenis kain.

## 3. Aktor & Hak Akses (Multi-Role)

| Aktor | Jenis | Platform | Tanggung Jawab Utama |
| :--- | :--- | :--- | :--- |
| **Pelanggan** | Primer | Mobile | Login ke akun pelanggan, membuat pesanan mandiri, memilih/mengubah jadwal, memantau status real-time, menerima E-Invoice, dan membayar secara digital. |
| **Pemilik / Admin** | Primer | Web / Mobile | Login ke dashboard admin, mengelola antrean penyetrikaan, menimbang & menerbitkan E-Invoice, mengelola tarif dasar per kg, dan memantau laporan serta arsip tutup buku harian. |
| **Kurir** | Primer | Mobile | Login ke akun kurir, melihat daftar tugas & rute teroptimasi, mengubah status ke `DALAM_PERJALANAN`, memindai QR/ID tas pakaian, dan mengonfirmasi pengantaran selesai. |
| **Payment Gateway** | Sekunder | API Eksternal | Memproses transaksi non-tunai (Transfer Bank, QRIS, e-Wallet) dan mengirimkan callback validasi pembayaran (Lunas / Gagal). |

## 4. Alur Proses Utama & Siklus Status

### Pemetaan Use Case Utama

| ID | Use Case | Aktor Utama | Event Pemicu |
| :--- | :--- | :--- | :--- |
| **UC-01** | Membuat Pesanan dan Memilih Jadwal | Pelanggan | EV-01 (Pesanan baru dibuat) |
| **UC-02** | Menjemput Pakaian (Scan QR) | Kurir | EV-02 (Rute terbentuk), EV-03 (Dijemput) |
| **UC-03** | Memperbarui Status Penyetrikaan | Pemilik/Admin | Transisi setelah EV-03 |
| **UC-04** | Menimbang dan Menerbitkan Tagihan | Pemilik/Admin | EV-04 (E-Invoice terbit) |
| **UC-05** | Membayar dan Mengantar Pesanan | Pelanggan, Kurir, Payment Gateway | EV-05 (Bayar), EV-06 (Siap Diantar), EV-07 (Selesai) |
| **UC-06** | Menutup Buku dan Melihat Laporan Harian | Pemilik/Admin, Timer Sistem | EV-08 (Tutup buku 23:59 WIB) |

### Enumerasi Status Sistem (Sesuai Class Diagram CLS-01)

- **`StatusPesanan`:** `BARU` -> `MENUNGGU_PENJEMPUTAN` -> `DIJEMPUT` -> `DIPROSES` -> `MENUNGGU_PEMBAYARAN` -> `LUNAS` -> `SIAP_DIANTAR` -> `SELESAI`
- **`StatusKurir`:** `TERSEDIA`, `DALAM_PERJALANAN`
- **`MetodePembayaran`:** `TRANSFER_BANK`, `QRIS`, `E_WALLET`

## 5. Kebutuhan Fungsional (Functional Requirements)

### 0. Autentikasi & Akses Multi-Role (Pendukung NFR-04)

| Kode | Kebutuhan Fungsional | Relasi / Catatan |
| :--- | :--- | :--- |
| **FR-00** | Menyediakan halaman **Login** (input No. HP/Email dan Password, validasi kredensial tidak boleh kosong/salah) serta **Logout** untuk mengarahkan pengguna ke antarmuka sesuai perannya (Pelanggan, Kurir, atau Pemilik/Admin). | Mendukung NFR-04 (*Multi-Role Access Control*) |
| **FR-00B** | Menyediakan opsi **Demo Role Switcher** (pindah peran cepat antara Pelanggan, Kurir, dan Pemilik/Admin) pada prototipe untuk memudahkan pengujian alur *end-to-end* tanpa memutus sesi demonstrasi. | Khusus kebutuhan prototipe & demo EAS Tugas 2/3 |

### A. Pemesanan & Penjadwalan Mandiri (UC-01)

| Kode | Kebutuhan Fungsional | Relasi BR / Catatan |
| :--- | :--- | :--- |
| **FR-1** | Menyediakan antarmuka bagi pelanggan untuk membuat pesanan baru secara mandiri (*self-service*). | Maksimal 3 langkah (NFR-01) |
| **FR-2** | Memungkinkan pelanggan memilih slot jadwal penjemputan dan pengantaran yang tersedia. | BR-1.1 (10.00–19.00 WIB) |
| **FR-3** | Memvalidasi ketersediaan slot dan menyimpan data pesanan ke basis data. | BR-1.1, BR-1.2 |
| **FR-4** | Mengirimkan notifikasi penugasan penjemputan secara otomatis ke aplikasi Kurir setelah pesanan tersimpan. | EV-01 -> EV-02 |
| **FR-20\*** | *(Tambahan hasil audit T-02)* Menyediakan fitur ubah jadwal bagi pelanggan dengan pengecekan status kurir. | BR-1.2 (ditolak jika kurir `DALAM_PERJALANAN`) |

### B. Penjemputan Pakaian & Optimasi Rute (UC-02)

| Kode | Kebutuhan Fungsional | Relasi BR / Catatan |
| :--- | :--- | :--- |
| **FR-5** | Menampilkan daftar tugas penjemputan secara detail pada aplikasi Kurir. | EV-02 |
| **FR-6** | Mengurutkan rute penjemputan kurir berdasarkan lokasi terdekat/searah. | Optimasi rute otomatis |
| **FR-7** | Menyediakan pemindaian QR Code atau input ID Pesanan untuk verifikasi tas pakaian pelanggan. | BR-1.3 (wajib valid sebelum status berubah) |
| **FR-8** | Mengirimkan *push notification* ke pelanggan bahwa pakaian telah dijemput (`DIJEMPUT`). | EV-03 |

### C. Proses Penyetrikaan (UC-03)

| Kode | Kebutuhan Fungsional | Relasi BR / Catatan |
| :--- | :--- | :--- |
| **FR-9** | Menyediakan aksi bagi Pemilik untuk mengubah status pesanan dari `DIJEMPUT` menjadi `DIPROSES` (Sedang Disetrika). | BR-2.1 (tanpa surcharge jenis kain) |
| **FR-22\*** | *(Tambahan hasil audit T-04)* Mengirimkan notifikasi perubahan status `DIPROSES` ke aplikasi Pelanggan. | Selaras DFD 3.3 & SEQ-03 |

### D. Penimbangan & Kalkulasi Harga Otomatis (UC-04)

| Kode | Kebutuhan Fungsional | Relasi BR / Catatan |
| :--- | :--- | :--- |
| **FR-10** | Menyediakan form input berat pakaian (kg) bagi Pemilik dengan validasi angka > 0. | Mencegah typo/input kosong |
| **FR-11** | Menghitung total tagihan secara otomatis (`beratKg * tarifPerKg`). | BR-3.1 |
| **FR-12** | Menerbitkan tagihan digital (E-Invoice) seketika setelah kalkulasi berhasil. | EV-04 |
| **FR-13** | *(Terkoreksi sesuai audit T-01 & BR-4.1)* Mengubah status pesanan menjadi `MENUNGGU_PEMBAYARAN` dan mengirimkan notifikasi E-Invoice ke pelanggan. | Sebelumnya tertulis "Siap Diantar" di Dok. 1.7 |
| **FR-21\*** | *(Tambahan hasil audit T-03)* Menyediakan menu pengelolaan tarif dasar per kg bagi Pemilik. | Selaras DFD 4.1 & `TarifDasar.perbarui()` |

### E. Pembayaran Digital & Pengantaran (UC-05)

| Kode | Kebutuhan Fungsional | Relasi BR / Catatan |
| :--- | :--- | :--- |
| **FR-14** | Terintegrasi dengan Payment Gateway untuk pembayaran via Transfer Bank, QRIS, atau e-Wallet. | *Pass-through* (tanpa saldo internal) |
| **FR-15** | Menerima respons Payment Gateway secara otomatis untuk memvalidasi pembayaran, mengubah status menjadi `LUNAS`, lalu `SIAP_DIANTAR`. | EV-05, EV-06, BR-4.1 |
| **FR-16** | Menampilkan rute pengantaran teroptimasi kepada Kurir hanya untuk pesanan berstatus `SIAP_DIANTAR` (sudah lunas). | BR-4.1 (`cekSiapDiantar()`) |
| **FR-17** | Menyediakan tombol konfirmasi penyelesaian pengantaran bagi Kurir untuk mengubah status menjadi `SELESAI`. | EV-07 |

### F. Pelaporan Transaksi & Keuangan (UC-06)

| Kode | Kebutuhan Fungsional | Relasi BR / Catatan |
| :--- | :--- | :--- |
| **FR-18** | Merekam seluruh transaksi lunas dan menjalankan tutup buku otomatis setiap pukul 23:59 WIB (membuat laporan bernilai 0 jika tidak ada transaksi). | EV-08, BR-5.1 |
| **FR-19** | Menyediakan dashboard laporan keuangan dan statistik pesanan harian bagi Pemilik tanpa hitung manual. | Akses khusus role Pemilik/Admin |

## 6. Arsitektur Menu & Aksesibilitas Navigasi (Semua Menu Aktif)

Seluruh item menu navigasi, *badge* informasi yang dapat diklik, dan tombol aksi cepat (*quick action*) pada setiap peran wajib terhubung ke halaman, panel, atau modal fungsional—tidak boleh ada menu statis atau tautan mati (*dead link*).

### A. Portal Login & Manajemen Sesi
| Menu / Komponen | Fungsi & Halaman Tujuan |
| :--- | :--- |
| **Halaman Login** | Form No. HP/Email + Password (`FR-00`), pesan validasi error, serta tombol masuk sesuai peran. |
| **Role Switcher & Logout** | Pengalih peran cepat (`FR-00B`) dan tombol keluar sesi ke halaman Login. |

### B. Menu Pelanggan (Mobile App)
| Menu / Komponen | Referensi | Halaman / Aksi Tujuan yang Wajib Dapat Diakses |
| :--- | :--- | :--- |
| **Beranda & Ringkasan Status** | FR-1, FR-8 | Status pesanan aktif real-time dan tombol cepat buat pesanan. |
| **Buat Pesanan Baru** | UC-01, FR-1–FR-3 | Formulir pilih slot jemput/antar (validasi 10.00–19.00 WIB) dan konfirmasi pesanan. |
| **Riwayat & Ubah Jadwal** | FR-20, BR-1.2 | Daftar pesanan, detail status, dan modal/halaman ubah jadwal (terkunci jika kurir `DALAM_PERJALANAN`). |
| **E-Invoice & Pembayaran** | UC-05, FR-14–FR-15 | Detail tagihan (`beratKg * tarifPerKg`), pilihan `TRANSFER_BANK` / `QRIS` / `E_WALLET`, serta simulasi status bayar. |
| **Notifikasi** | FR-8, FR-22, FR-13 | Daftar notifikasi perubahan status (`DIJEMPUT`, `DIPROSES`, `E-Invoice`, `SIAP_DIANTAR`). |

### C. Menu Kurir (Mobile App)
| Menu / Komponen | Referensi | Halaman / Aksi Tujuan yang Wajib Dapat Diakses |
| :--- | :--- | :--- |
| **Daftar Tugas & Rute Jemput** | UC-02, FR-5, FR-6 | Daftar penjemputan terurut berdasarkan rute optimal + tombol ubah status `DALAM_PERJALANAN`. |
| **Scan QR / Input ID Tas** | FR-7, BR-1.3 | Antarmuka pemindai QR atau input manual kode tas dengan validasi sukses/ditolak. |
| **Rute Pengantaran** | FR-16, BR-4.1 | Daftar & peta rute antar khusus pesanan berstatus `SIAP_DIANTAR` (pesanan belum lunas tertahan). |
| **Konfirmasi Selesai Antar** | FR-17, EV-07 | Tombol penyelesaian pengantaran untuk mengubah status menjadi `SELESAI`. |

### D. Menu Pemilik / Admin (Web Dashboard — Mengacu Layout UI SteamGo)
| Menu / Tombol Aksi | Referensi | Halaman / Modal Tujuan yang Wajib Dapat Diakses |
| :--- | :--- | :--- |
| **Dashboard & Laporan** | FR-19, UC-06 | Ringkasan KPI hari ini, daftar pesanan aktif (filter `SEMUA`, `DIJEMPUT`, `DIPROSES`), grafik pendapatan 7 hari, dan riwayat tutup buku. |
| **Antrean Penyetrikaan** | UC-03, FR-9, FR-22 | Halaman kelola antrean pesanan `DIJEMPUT` -> `DIPROSES` (tombol `MULAI SETRIKA` yang memicu notifikasi `FR-22`). |
| **Timbang & E-Invoice** *(sidebar, tombol header `Timbang & Terbitkan Tagihan`, & tombol kartu `TIMBANG & TAGIH`)* | UC-04, FR-10–FR-13 | Halaman/modal input berat pakaian (kg) dengan validasi `> 0`, pratinjau kalkulasi otomatis `berat * tarifPerKg`, dan penerbitan E-Invoice (status berubah ke `MENUNGGU_PEMBAYARAN`). |
| **Kelola Tarif Dasar** *(sidebar & badge header `TARIF: RP 5.000 / KG`)* | FR-21, CLS-05 | Halaman/modal pengaturan tarif dasar per kg (ubah nilai tarif aktif, tanggal berlaku, dan riwayat perubahan tarif). |
| **Arsip Tutup Buku** | UC-06, FR-18, BR-5.1 | Halaman riwayat laporan tutup buku harian pukul 23:59 WIB (termasuk laporan bernilai Rp 0 pada hari tanpa transaksi) beserta detail transaksi lunas per tanggal. |

## 7. Aturan Bisnis (Business Rules)

| Kode | Area | Aturan Bisnis |
| :--- | :--- | :--- |
| **BR-1.1** | Penjadwalan | Pemesanan dan pemilihan slot jemput/antar hanya valid pada rentang 10.00–19.00 WIB. |
| **BR-1.2** | Penjadwalan | Pelanggan tidak diizinkan mengubah jadwal/lokasi jika status kurir sudah `DALAM_PERJALANAN`. |
| **BR-1.3** | Logistik | Pakaian wajib masuk tas ber-ID/QR valid sebelum kurir dapat mengubah status menjadi `DIJEMPUT`. |
| **BR-2.1** | Penyetrikaan | Seluruh jenis kain (nilon, katun, sutra, dll.) diproses standar tanpa biaya tambahan (*surcharge*). |
| **BR-3.1** | Kalkulasi | Total tagihan mutlak dihitung dari berat bersih (kg) x tarif dasar per kg yang berlaku. |
| **BR-4.1** | Pembayaran | Status pesanan tidak dapat menjadi `SIAP_DIANTAR` dan rute antar tidak tampil di aplikasi kurir sebelum pembayaran tervalidasi `LUNAS` oleh Payment Gateway. |
| **BR-5.1** | Pelaporan | Seluruh transaksi lunas harian wajib ditutup (Tutup Buku) otomatis tepat pukul 23:59 WIB. |

## 8. Kebutuhan Non-Fungsional (NFR)

| Kode | Aspek | Spesifikasi |
| :--- | :--- | :--- |
| **NFR-01** | Usability | Alur pemesanan pelanggan baru maksimal 3 langkah (pilih jadwal/layanan, alamat, konfirmasi). |
| **NFR-02** | Performance | Waktu respons muat halaman, kalkulasi harga, dan peta rute <= 3 detik pada koneksi 4G standar. |
| **NFR-03** | Security | Enkripsi data pribadi pelanggan (nama, nomor HP, alamat) menggunakan protokol HTTPS/SSL. |
| **NFR-04** | Access Control | Pembatasan fitur berbasis peran melalui mekanisme Login (Pelanggan tidak dapat melihat laporan; Kurir tidak dapat mengubah tarif/berat). |
| **NFR-05** | Availability | Uptime aplikasi dan database minimal 99% (aktif 24 jam). |
| **NFR-06** | Compatibility | Kompatibel minimal pada Android 8.0 (Oreo) dan iOS 13 ke atas. |
| **NFR-07** | Reliability | Auto-backup data laporan keuangan harian minimal 1 kali sehari pukul 23:59 WIB. |
| **NFR-08** | Localization | Antarmuka, pesan error, notifikasi, dan timestamp menggunakan Bahasa Indonesia serta zona waktu WIB. |

## 9. Entitas & Model Data Inti (Ringkasan CLS-01 s.d. CLS-10)

| ID Kelas | Nama Kelas | Atribut Utama | Operasi Utama |
| :--- | :--- | :--- | :--- |
| **CLS-01** | `Pelanggan` | `idPelanggan`, `nama`, `noHp`, `alamat` | `terimaNotifikasi()`, `lihatStatusPesanan()` |
| **CLS-02** | `Pesanan` | `idPesanan`, `kodeQR`, `alamatJemput`, `alamatAntar`, `beratKg`, `status`, `waktuDibuat` | `buatPesanan()`, `validasiPesanan()`, `simpanPesanan()`, `ubahStatus()`, `ubahJadwal()`, `validasiQR()`, `simpanBerat()`, `cekSiapDiantar()` |
| **CLS-03** | `SlotJadwal` | `idSlot`, `tanggal`, `jamMulai`, `jamSelesai`, `kuota`, `terisi` | `validasiJamOperasional()`, `cekKetersediaan()`, `pesanSlot()`, `lepasSlot()` |
| **CLS-04** | `Kurir` | `idKurir`, `nama`, `noHp`, `statusKurir` | `lihatDaftarTugas()`, `susunRute()`, `ubahStatusKurir()`, `cekStatus()`, `lihatRuteAntar()` |
| **CLS-05** | `TarifDasar` | `idTarif`, `tarifPerKg`, `berlakuSejak` | `ambilTarifAktif()`, `perbarui()` |
| **CLS-06** | `Tagihan` | `noInvoice`, `totalHarga`, `tglTerbit`, `statusBayar` | `tampilkan()`, `hitungTotal()`, `terbitkan()`, `tandaiLunas()` |
| **CLS-07** | `Pembayaran` | `idTransaksi`, `metode`, `jumlah`, `waktuBayar`, `statusGateway` | `mulaiPembayaran()`, `terimaRespons()`, `simpanTransaksi()`, `ambilTransaksiLunas()` |
| **CLS-08** | `LaporanHarian` | `tanggal`, `jumlahPesanan`, `totalPendapatan`, `waktuTutupBuku` | `tutupBuku()`, `rekapTransaksi()`, `tampilkanDashboard()` |
| **CLS-09** | `Notifikasi` | `idNotifikasi`, `jenis`, `pesan`, `waktuKirim` | `kirim()` |
| **CLS-10** | `PemilikAdmin` | `idAdmin`, `nama`, `noHp` | `lihatLaporan()` |

## 10. Kriteria Penerimaan & Cakupan Pengujian (Acuan EAS Tugas 2)

Prototipe UI wajib diverifikasi terhadap 5 dimensi pengujian (*Requirement Alignment*, *UI Component Correctness*, *Interaction & Navigation Flow*, *Business Process & Rules*, dan *System Response & Output*) dengan cakupan skenario minimal:

- **Positive / Happy Path:** Login sesuai peran (`FR-00`) -> Pemesanan valid dalam jam operasional -> Scan QR valid (TC-03) -> Input berat 3,5 kg x Rp 5.000 = Rp 17.500 (TC-04) -> Pembayaran sukses -> Pengantaran selesai -> Laporan harian terbentuk (TC-06).
- **Negative Testing:** Login dengan kredensial salah/kosong ditolak; pemesanan di luar jam 10.00–19.00 WIB ditolak (TC-01); ubah jadwal saat kurir `DALAM_PERJALANAN` dikunci (TC-02); pembayaran gagal mempertahankan status `MENUNGGU_PEMBAYARAN`.
- **Input Validation:** Input berat kosong/negatif/0 pada form timbang menampilkan pesan error; scan QR/ID tidak valid ditolak dan status tetap `MENUNGGU_PENJEMPUTAN`.
- **Alternative Flow:** Pemilihan slot jadwal penuh meminta pilih slot lain; hari tanpa transaksi tetap menghasilkan laporan harian bernilai nol pada pukul 23:59 WIB.
- **System Response & Output:** Seluruh menu navigasi (Login, menu Pelanggan, menu Kurir, serta 5 menu & tombol cepat Pemilik/Admin) dapat dibuka dan berfungsi; rute pengantaran tertahan di aplikasi kurir sebelum status `LUNAS` (TC-05); E-Invoice dan notifikasi perubahan status tampil sesuai urutan `StatusPesanan`.