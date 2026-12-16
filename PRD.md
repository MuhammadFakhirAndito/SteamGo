# Product Requirements Document (PRD) — SteamGo

| Informasi | Detail |
| :--- | :--- |
| **Proyek** | SteamGo — Sistem Informasi Jasa Setrika Uap |
| **Penyusun** | Muhammad Fakhir Andito (124250078) |
| **Mata Kuliah** | Rancang Kebutuhan Perangkat Lunak (RKPL) |
| **Versi** | 1.2 (Tersinkronisasi dengan 20 Layar Figma & Evaluasi EAS Tugas 2) |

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
- **Di Luar Cakupan (Out of Scope v1.2):** Pembelian/manajemen stok bahan baku (gas LPG, air murni, pewangi), pembayaran tunai di tempat (COD), serta pembedaan tarif per jenis kain.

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
| **FR-2** | Memungkinkan pelanggan memilih slot jadwal penjemputan (`slotJemput`) dan pengantaran (`slotAntar`) secara terpisah sesuai slot yang tersedia. | BR-1.1 (10.00–19.00 WIB), CLS-02 |
| **FR-3** | Memvalidasi ketersediaan slot dan menyimpan data pesanan ke basis data. | BR-1.1, BR-1.2 |
| **FR-4** | Mengirimkan notifikasi penugasan penjemputan secara otomatis ke aplikasi Kurir setelah pesanan tersimpan. | EV-01 -> EV-02 |
| **FR-20\*** | *(Tambahan hasil audit T-02)* Menyediakan fitur ubah jadwal bagi pelanggan dengan pengecekan status kurir. | BR-1.2 (ditolak jika kurir `DALAM_PERJALANAN`) |

### B. Penjemputan Pakaian & Optimasi Rute (UC-02)

| Kode | Kebutuhan Fungsional | Relasi BR / Catatan |
| :--- | :--- | :--- |
| **FR-5** | Menampilkan daftar tugas penjemputan secara detail pada aplikasi Kurir. | EV-02 |
| **FR-6** | Mengurutkan rute penjemputan kurir berdasarkan lokasi terdekat/searah. | Optimasi rute otomatis |
| **FR-7** | Menyediakan pemindaian QR Code atau input ID Pesanan untuk verifikasi tas pakaian pelanggan, lengkap dengan state penolakan jika kode tidak cocok. | BR-1.3 (wajib valid sebelum status berubah) |
| **FR-8** | Mengirimkan *push notification* ke pelanggan bahwa pakaian telah dijemput (`DIJEMPUT`). | EV-03 |

### C. Proses Penyetrikaan (UC-03)

| Kode | Kebutuhan Fungsional | Relasi BR / Catatan |
| :--- | :--- | :--- |
| **FR-9** | Menyediakan aksi bagi Pemilik untuk mengubah status pesanan dari `DIJEMPUT` menjadi `DIPROSES` (Sedang Disetrika). | BR-2.1 (tanpa surcharge jenis kain) |
| **FR-22\*** | *(Tambahan hasil audit T-04)* Mengirimkan notifikasi perubahan status `DIPROSES` ke aplikasi Pelanggan. | Selaras DFD 3.3 & SEQ-03 |

### D. Penimbangan & Kalkulasi Harga Otomatis (UC-04)

| Kode | Kebutuhan Fungsional | Relasi BR / Catatan |
| :--- | :--- | :--- |
| **FR-10** | Menyediakan form input berat pakaian (kg) bagi Pemilik dengan validasi angka `> 0` serta pesan error visual jika input kosong/nol/negatif. | Mencegah typo/input kosong (ACT-04) |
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

## 6. Arsitektur Menu, Pemetaan Layar Figma & Aturan UI State

Seluruh 20 layar pada prototipe Figma (`L1, P1–P8`, `K0–K4`, `A0–A5`), *badge* informasi yang dapat diklik, dan tombol aksi cepat wajib terhubung ke halaman, panel, atau modal fungsional tanpa tautan mati (*dead link*), serta menerapkan *error/disabled state* yang sesuai aturan bisnis.

### A. Portal Login & Manajemen Sesi
| ID Layar | Menu / Komponen | Referensi | Fungsi & Aturan UI State |
| :--- | :--- | :--- | :--- |
| **L1** | Login Utama & Demo Role Switcher | FR-00, FR-00B, NFR-04 | Form No. HP/Email + Password dengan validasi error, tombol masuk akun, dan pengalih peran cepat (`PELANGGAN`, `KURIR`, `ADMIN`). |
| **K0** | Login Kurir | FR-00, NFR-04 | Form login khusus akun Kurir disertai informasi pembatasan akses (tanpa akses laporan keuangan/tarif). |
| **A0** | Login Pemilik / Admin | FR-00, NFR-04 | Form login khusus Dashboard Operasional Web untuk peran Pemilik/Admin. |

### B. Menu Pelanggan — Mobile App (8 Layar: P1–P8)
| ID Layar | Menu / Komponen | Referensi | Fungsi & Aturan UI State |
| :--- | :--- | :--- | :--- |
| **P1** | Beranda Pelanggan | FR-1, FR-8 | Ringkasan tarif aktif, jam operasional, estimasi `<= 5 jam`, kartu pesanan aktif real-time, ikon notifikasi, dan tombol `+ Buat Pesanan Baru`. |
| **P2** | Buat Pesanan Baru (3 Langkah) | UC-01, FR-1–FR-3, NFR-01 | Stepper `1. Jadwal -> 2. Alamat -> 3. Konfirmasi`. **Aturan UI (perbaikan DEF-003):** wajib memisahkan pemilih **Slot Penjemputan (`slotJemput`)** dan **Slot Pengantaran (`slotAntar`)** dalam rentang 10.00–19.00 WIB; slot penuh tampil nonaktif. |
| **P3** | Lacak Pesanan & Ubah Jadwal | FR-20, BR-1.2, CLS-02 | Timeline 8 tahap `StatusPesanan`, detail kurir bertugas, dan tombol `Ubah Jadwal / Alamat`. **Aturan UI (perbaikan DEF-004):** tombol `Buka E-Invoice & Pembayaran` wajib berstatus **disabled** selama status masih `BARU` s.d. `DIPROSES`, dan baru aktif saat `MENUNGGU_PEMBAYARAN`. |
| **P4** | E-Invoice & Pembayaran | UC-05, FR-14, BR-3.1 | Rincian berat (kg), tarif dasar, surcharge `Rp 0`, total tagihan, pilihan metode `QRIS`, `Transfer Bank`, atau `e-Wallet`, dan tombol bayar. |
| **P5** | Konfirmasi Pembayaran Lunas | FR-15, EV-05, EV-06 | Bukti validasi Payment Gateway (ID Transaksi, transisi `LUNAS -> SIAP_DIANTAR`, status rute kurir aktif) serta tombol pantau pengantaran. |
| **P6** | Validasi & Error States | BR-1.1, BR-1.2, BR-4.1 | Tampilan penolakan pemesanan di luar jam 10.00–19.00 WIB, tombol ubah jadwal terkunci saat kurir `DALAM_PERJALANAN`, dan status gagal bayar dengan tombol coba ulang. |
| **P7** | Notifikasi Status | FR-8, FR-13, FR-22, CLS-09 | Daftar riwayat notifikasi real-time. **Aturan UI (perbaikan DEF-005):** badge status wajib selaras dengan enumerasi `StatusPesanan` (`DIJEMPUT • EV-03`, `DIPROSES • FR-22`, `E-INVOICE • FR-13`, `SIAP_DIANTAR • EV-06`, dan `SELESAI • EV-07`). |
| **P8** | Profil, Role Switcher & Logout | FR-00, FR-00B, NFR-04 | Data profil pelanggan, alamat utama, informasi batasan akses peran, tombol ganti peran demo, dan tombol logout. |

### C. Menu Kurir — Mobile App (4 Layar: K1–K4)
| ID Layar | Menu / Komponen | Referensi | Fungsi & Aturan UI State |
| :--- | :--- | :--- | :--- |
| **K1** | Tugas & Rute Teroptimasi | UC-02, FR-5, FR-6, FR-16, BR-4.1 | Badge status `TERSEDIA` / `DALAM_PERJALANAN`, filter `SEMUA / JEMPUT / ANTAR`, peta rute optimal, daftar tugas jemput & antar, serta penahanan otomatis pesanan belum `LUNAS`. |
| **K2** | Pindai QR / Input ID Tas | FR-7, BR-1.3, SEQ-02 | Viewfinder kamera QR dan input manual kode tas. **Aturan UI (perbaikan DEF-001):** wajib menyediakan dua state visual—state sukses (`QR VALID`, tombol konfirmasi aktif) dan **state error (`QR / ID TIDAK VALID`, alert merah, tombol `Konfirmasi Dijemput` disabled, status tetap `MENUNGGU_PENJEMPUTAN`)**. |
| **K3** | Konfirmasi Pengantaran | FR-17, EV-07, BR-4.1 | Detail pelanggan & kode tas untuk pesanan `SIAP_DIANTAR`, checklist verifikasi serah terima non-tunai, dan tombol `Selesaikan Pengantaran (SELESAI)`. |
| **K4** | Riwayat & Profil Kurir | CLS-04, FR-00, NFR-04 | Identitas kurir, metrik rata-rata pesanan/trip (target >= 3), riwayat tugas `SELESAI` hari ini, dan tombol logout. |

### D. Menu Pemilik / Admin — Web Dashboard (5 Layar: A1–A5)
| ID Layar | Menu / Tombol Aksi | Referensi | Fungsi & Aturan UI State |
| :--- | :--- | :--- | :--- |
| **A1** | Dashboard Operasional & Laporan Harian | FR-19, UC-06 | 4 kartu KPI, daftar `Kelola Pesanan Aktif` (filter status & tombol cepat `MULAI SETRIKA` / `TIMBANG & TAGIH`), grafik pendapatan 7 hari, riwayat tutup buku, serta tombol header `TARIF` & `Timbang & Terbitkan Tagihan`. |
| **A2** | Penimbangan, E-Invoice & Tarif Dasar | UC-04, FR-10–FR-13, BR-3.1 | Form input berat (kg), kalkulasi otomatis `beratKg * tarifPerKg`, pratinjau E-Invoice, dan tombol terbitkan ke `MENUNGGU_PEMBAYARAN`. **Aturan UI (perbaikan DEF-002):** wajib menampilkan **inline validation error merah** jika input berat kosong atau `<= 0` dengan tombol `Terbitkan E-Invoice` berstatus **disabled**. |
| **A3** | Antrean Penyetrikaan Uap | UC-03, FR-9, FR-22 | Daftar pesanan berstatus `DIJEMPUT` untuk diubah ke `DIPROSES`, memicu notifikasi `FR-22` ke pelanggan. |
| **A4** | Kelola Tarif Dasar | FR-21, CLS-05 | Informasi tarif aktif per kg, form pembaruan tarif baru & tanggal berlaku (`TarifDasar.perbarui()`), serta log riwayat tarif. |
| **A5** | Arsip Tutup Buku 23:59 WIB | UC-06, FR-18, BR-5.1 | Daftar laporan tutup buku harian pukul 23:59 WIB (termasuk laporan bernilai `Rp 0` pada hari tanpa transaksi) beserta panel detail transaksi lunas. |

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

## 10. Kriteria Penerimaan & Cakupan Pengujian (Tersinkronisasi EAS Tugas 2)

Prototipe UI diverifikasi terhadap 5 dimensi pengujian (*Requirement Alignment*, *UI Component Correctness*, *Interaction & Navigation Flow*, *Business Process & Rules*, dan *System Response & Output*) melalui **8 skenario uji (`TC-01` s.d. `TC-08`)**:

- **Positive / Happy Path (`TC-01`, `TC-05`):** Login sesuai peran (`L1`) -> pemesanan valid dalam jam operasional (`P1`–`P3`) -> penimbangan `3,5 kg x Rp 5.000 = Rp 17.500` tanpa surcharge (`A2`) -> E-Invoice terbit (`P4`) dengan status `MENUNGGU_PEMBAYARAN`.
- **Negative Testing (`TC-02`, `TC-03`):** Pemesanan pukul 19.30 WIB di luar jam 10.00–19.00 WIB ditolak (`P6`, `BR-1.1`); aksi ubah jadwal terkunci saat kurir berstatus `DALAM_PERJALANAN` (`P6`, `BR-1.2`); gagal bayar mempertahankan status `MENUNGGU_PEMBAYARAN`.
- **Input Validation (`TC-04`, `TC-06`):** Scan QR/ID tas tidak valid pada `K2` menampilkan alert penolakan dan menonaktifkan konfirmasi (`BR-1.3`, `DEF-001`); input berat kosong/`<= 0` pada `A2` menampilkan inline validation error dan menolak penerbitan E-Invoice (`FR-10`, `DEF-002`).
- **System Response / Output (`TC-07`):** Pesanan belum `LUNAS` (`#SG-039`) tertahan dari rute antar kurir (`K1`, `BR-4.1`); pembayaran tervalidasi `LUNAS` (`P5`) membuka rute antar kurir hingga `SELESAI` (`K3`).
- **Alternative Flow (`TC-08`):** Seluruh menu sidebar Admin (`A1`–`A5`) aktif, pembaruan tarif dasar tercatat di log (`A4`), dan hari tanpa transaksi tetap menghasilkan laporan tutup buku pukul 23:59 WIB bernilai `Rp 0` (`A5`, `BR-5.1`).
