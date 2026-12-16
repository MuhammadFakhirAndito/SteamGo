import React, { createContext, useContext, useState } from 'react';

export const STATUS_PESANAN = [
  'BARU',
  'MENUNGGU_PENJEMPUTAN',
  'DIJEMPUT',
  'DIPROSES',
  'MENUNGGU_PEMBAYARAN',
  'LUNAS',
  'SIAP_DIANTAR',
  'SELESAI',
];

export const STATUS_LABELS = {
  BARU: 'Baru',
  MENUNGGU_PENJEMPUTAN: 'Menunggu Penjemputan',
  DIJEMPUT: 'Dijemput Kurir',
  DIPROSES: 'Sedang Disetrika',
  MENUNGGU_PEMBAYARAN: 'Menunggu Pembayaran',
  LUNAS: 'Lunas',
  SIAP_DIANTAR: 'Siap Diantar',
  SELESAI: 'Selesai',
};

export const formatRupiah = (amount) =>
  `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;

const nowWib = () => {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}.${mm} WIB`;
};

const INITIAL_SLOTS = [
  { id: 'SLOT-1', label: '10.00–12.00 WIB', startHour: 10, endHour: 12, kuota: 4, terisi: 2 },
  { id: 'SLOT-2', label: '13.00–15.00 WIB', startHour: 13, endHour: 15, kuota: 4, terisi: 2 },
  { id: 'SLOT-3', label: '15.00–17.00 WIB', startHour: 15, endHour: 17, kuota: 4, terisi: 4 },
  { id: 'SLOT-4', label: '17.00–19.00 WIB', startHour: 17, endHour: 19, kuota: 4, terisi: 1 },
];

const INITIAL_ORDERS = [
  {
    idPesanan: 'SG-041',
    kodeQR: 'QR-SG-041',
    pelanggan: 'Nabila Putri',
    noHp: '0812-9876-5432',
    alamatJemput: 'Jl. Kaliurang KM 6,5 No. 18, Sleman',
    alamatAntar: 'Jl. Kaliurang KM 6,5 No. 18, Sleman',
    slotId: 'SLOT-2',
    slotLabel: '13.00–15.00 WIB',
    slotAntarId: 'SLOT-4',
    slotAntarLabel: '17.00–19.00 WIB',
    catatan: 'Titip di pos satpam depan blok B',
    beratKg: null,
    tarifPerKg: 5000,
    totalHarga: null,
    noInvoice: null,
    metodeBayar: null,
    statusBayar: 'BELUM_TERBIT',
    status: 'MENUNGGU_PENJEMPUTAN',
    jarakKm: 0.8,
    waktuDibuat: '14.05 WIB',
  },
  {
    idPesanan: 'SG-042',
    kodeQR: 'QR-SG-042',
    pelanggan: 'Raka Wijaya',
    noHp: '0813-4455-7788',
    alamatJemput: 'Jl. Palagan Tentara Pelajar No. 22, Sleman',
    alamatAntar: 'Jl. Palagan Tentara Pelajar No. 22, Sleman',
    slotId: 'SLOT-2',
    slotLabel: '13.00–15.00 WIB',
    slotAntarId: 'SLOT-4',
    slotAntarLabel: '17.00–19.00 WIB',
    catatan: 'Pakaian kemeja kerja',
    beratKg: null,
    tarifPerKg: 5000,
    totalHarga: null,
    noInvoice: null,
    metodeBayar: null,
    statusBayar: 'BELUM_TERBIT',
    status: 'DIJEMPUT',
    jarakKm: 1.4,
    waktuDibuat: '13.15 WIB',
  },
  {
    idPesanan: 'SG-043',
    kodeQR: 'QR-SG-043',
    pelanggan: 'Dewi Lestari',
    noHp: '0856-9012-3456',
    alamatJemput: 'Perum Pogung Baru Blok C-12, Sleman',
    alamatAntar: 'Perum Pogung Baru Blok C-12, Sleman',
    slotId: 'SLOT-1',
    slotLabel: '10.00–12.00 WIB',
    catatan: 'Kain katun & sutra standar',
    beratKg: null,
    tarifPerKg: 5000,
    totalHarga: null,
    noInvoice: null,
    metodeBayar: null,
    statusBayar: 'BELUM_TERBIT',
    status: 'DIPROSES',
    jarakKm: 1.9,
    waktuDibuat: '11.20 WIB',
  },
  {
    idPesanan: 'SG-039',
    kodeQR: 'QR-SG-039',
    pelanggan: 'Budi Santoso',
    noHp: '0812-3344-5566',
    alamatJemput: 'Jl. Seturan Raya No. 9, Sleman',
    alamatAntar: 'Jl. Seturan Raya No. 9, Sleman',
    slotId: 'SLOT-1',
    slotLabel: '10.00–12.00 WIB',
    catatan: '',
    beratKg: 4.0,
    tarifPerKg: 5000,
    totalHarga: 20000,
    noInvoice: 'INV-039',
    metodeBayar: null,
    statusBayar: 'MENUNGGU',
    status: 'MENUNGGU_PEMBAYARAN',
    jarakKm: 2.4,
    waktuDibuat: '10.30 WIB',
  },
  {
    idPesanan: 'SG-040',
    kodeQR: 'QR-SG-040',
    pelanggan: 'Nabila Putri',
    noHp: '0812-9876-5432',
    alamatJemput: 'Jl. Kaliurang KM 6,5 No. 18, Sleman',
    alamatAntar: 'Jl. Kaliurang KM 6,5 No. 18, Sleman',
    slotId: 'SLOT-1',
    slotLabel: '10.00–12.00 WIB',
    catatan: 'Linen & gamis harian',
    beratKg: 3.5,
    tarifPerKg: 5000,
    totalHarga: 17500,
    noInvoice: 'INV-040',
    metodeBayar: 'QRIS',
    statusBayar: 'LUNAS',
    status: 'SIAP_DIANTAR',
    jarakKm: 2.1,
    waktuDibuat: '10.10 WIB',
  },
  {
    idPesanan: 'SG-038',
    kodeQR: 'QR-SG-038',
    pelanggan: 'Maya Kusuma',
    noHp: '0819-8877-6655',
    alamatJemput: 'Jl. Gejayan Gang Guru No. 4, Sleman',
    alamatAntar: 'Jl. Gejayan Gang Guru No. 4, Sleman',
    slotId: 'SLOT-1',
    slotLabel: '10.00–12.00 WIB',
    catatan: '',
    beratKg: 3.0,
    tarifPerKg: 5000,
    totalHarga: 15000,
    noInvoice: 'INV-038',
    metodeBayar: 'TRANSFER_BANK',
    statusBayar: 'LUNAS',
    status: 'SELESAI',
    jarakKm: 1.7,
    waktuDibuat: '10.05 WIB',
  },
];

const INITIAL_NOTIFS = [
  {
    id: 'NTF-5',
    tag: 'E-INVOICE • FR-13',
    title: 'Tagihan #INV-039 Menunggu Pembayaran',
    body: 'Berat 4,0 kg × Rp 5.000 = Rp 20.000 (MENUNGGU_PEMBAYARAN). Selesaikan pembayaran agar rute antar dibuka.',
    time: '15.10 WIB',
    orderId: 'SG-039',
    highlight: true,
  },
  {
    id: 'NTF-4',
    tag: 'DIPROSES • FR-22',
    title: 'Pesanan #SG-043 Sedang Disetrika Uap',
    body: 'Pakaian telah masuk tahap penyetrikaan standar tanpa biaya tambahan jenis kain (BR-2.1).',
    time: '14.15 WIB',
    orderId: 'SG-043',
    highlight: false,
  },
  {
    id: 'NTF-3',
    tag: 'DIJEMPUT • EV-03',
    title: 'Tas QR-SG-042 Telah Dijemput Kurir',
    body: 'Kurir Dimas Pratama memverifikasi tas pakaian Anda menuju gerai SteamGo.',
    time: '13.45 WIB',
    orderId: 'SG-042',
    highlight: false,
  },
  {
    id: 'NTF-2',
    tag: 'SIAP_DIANTAR • EV-06',
    title: 'Pesanan #SG-040 Lunas & Siap Diantar',
    body: 'Pembayaran Rp 17.500 via QRIS tervalidasi LUNAS. Pesanan masuk rute pengantaran kurir.',
    time: '13.40 WIB',
    orderId: 'SG-040',
    highlight: false,
  },
  {
    id: 'NTF-1',
    tag: 'SELESAI • EV-07',
    title: 'Pesanan #SG-038 Selesai Diantar',
    body: 'Pakaian telah diterima pelanggan. Terima kasih telah menggunakan SteamGo.',
    time: 'Kemarin',
    orderId: 'SG-038',
    highlight: false,
  },
];

const INITIAL_REPORTS = [
  {
    id: 'LAP-20261209',
    tanggal: 'Rabu, 09 Des 2026',
    jumlahPesanan: 12,
    totalPendapatan: 225000,
    waktuTutupBuku: '23:59 WIB',
    transaksi: [
      { noInvoice: 'INV-036', pelanggan: 'Nabila Putri', beratKg: 4.0, metode: 'QRIS', total: 20000 },
      { noInvoice: 'INV-035', pelanggan: 'Raka Wijaya', beratKg: 3.5, metode: 'TRANSFER_BANK', total: 17500 },
      { noInvoice: 'INV-034', pelanggan: 'Siti Rahma', beratKg: 5.0, metode: 'E_WALLET', total: 25000 },
    ],
  },
  {
    id: 'LAP-20261208',
    tanggal: 'Selasa, 08 Des 2026 (Tanpa Transaksi)',
    jumlahPesanan: 0,
    totalPendapatan: 0,
    waktuTutupBuku: '23:59 WIB',
    transaksi: [],
  },
  {
    id: 'LAP-20261207',
    tanggal: 'Senin, 07 Des 2026',
    jumlahPesanan: 9,
    totalPendapatan: 172500,
    waktuTutupBuku: '23:59 WIB',
    transaksi: [
      { noInvoice: 'INV-029', pelanggan: 'Dewi Lestari', beratKg: 3.5, metode: 'QRIS', total: 17500 },
      { noInvoice: 'INV-028', pelanggan: 'Budi Santoso', beratKg: 4.5, metode: 'TRANSFER_BANK', total: 22500 },
    ],
  },
];

const INITIAL_RATES = [
  { idTarif: 'TRF-003', tarifPerKg: 5000, berlakuSejak: '01 Des 2026', aktif: true },
  { idTarif: 'TRF-002', tarifPerKg: 4500, berlakuSejak: '01 Okt – 30 Nov 2026', aktif: false },
  { idTarif: 'TRF-001', tarifPerKg: 4000, berlakuSejak: '01 Jul – 30 Sep 2026', aktif: false },
];

const SteamGoContext = createContext(null);

export function SteamGoProvider({ children }) {
  const [role, setRole] = useState(null); // null = Login, 'pelanggan' | 'kurir' | 'admin'
  const [slots, setSlots] = useState(INITIAL_SLOTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFS);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [rates, setRates] = useState(INITIAL_RATES);
  const [kurir, setKurir] = useState({
    idKurir: 'KUR-01',
    nama: 'Dimas Pratama',
    noHp: '0813-2244-5566',
    statusKurir: 'TERSEDIA', // 'TERSEDIA' | 'DALAM_PERJALANAN'
  });

  const activeRate = rates.find((r) => r.aktif) || rates[0];

  const pushNotif = (tag, title, body, orderId = null) => {
    setNotifications((prev) => [
      {
        id: `NTF-${Date.now()}`,
        tag,
        title,
        body,
        time: nowWib(),
        orderId,
        highlight: true,
      },
      ...prev.map((n) => ({ ...n, highlight: false })),
    ]);
  };

  // FR-00: Login with validation
  const login = (identity, password, targetRole = 'pelanggan') => {
    const idTrim = (identity || '').trim();
    const pwTrim = (password || '').trim();
    if (!idTrim || !pwTrim) {
      return {
        ok: false,
        message: 'Validasi FR-00: No. HP/Email dan Kata Sandi wajib diisi.',
      };
    }
    if (pwTrim.length < 4 || pwTrim === 'salah') {
      return {
        ok: false,
        message: 'Validasi FR-00: Kredensial salah. Periksa kembali No. HP/Email dan Kata Sandi Anda.',
      };
    }
    setRole(targetRole);
    return { ok: true, message: `Berhasil masuk sebagai ${targetRole}.` };
  };

  // FR-00B: Demo Role Switcher
  const switchRole = (targetRole) => {
    setRole(targetRole);
  };

  const logout = () => {
    setRole(null);
  };

  // UC-01, FR-1..FR-4, BR-1.1, DEF-003 (separate slotJemput & slotAntar)
  const createOrder = ({ slotId, slotAntarId, testOutsideHours, alamatJemput, alamatAntar, catatan }) => {
    if (testOutsideHours) {
      return {
        ok: false,
        code: 'TC-01 / BR-1.1',
        message:
          'Pemesanan pukul 19.30 WIB ditolak (BR-1.1). Layanan antar-jemput SteamGo hanya beroperasi pada rentang 10.00–19.00 WIB.',
      };
    }
    const slotJemput = slots.find((s) => s.id === slotId);
    const slotAntar = slots.find((s) => s.id === (slotAntarId || 'SLOT-4'));
    if (!slotJemput || !slotAntar) {
      return { ok: false, message: 'Pilih slot penjemputan dan pengantaran terlebih dahulu.' };
    }
    if (slotJemput.terisi >= slotJemput.kuota) {
      return {
        ok: false,
        code: 'ALTERNATIVE_FLOW',
        message: `Slot penjemputan ${slotJemput.label} sudah penuh (${slotJemput.terisi}/${slotJemput.kuota}). Silakan pilih slot lain.`,
      };
    }
    if (slotAntar.terisi >= slotAntar.kuota) {
      return {
        ok: false,
        code: 'ALTERNATIVE_FLOW',
        message: `Slot pengantaran ${slotAntar.label} sudah penuh (${slotAntar.terisi}/${slotAntar.kuota}). Silakan pilih slot lain.`,
      };
    }
    if (!alamatJemput?.trim()) {
      return { ok: false, message: 'Alamat penjemputan wajib diisi.' };
    }

    const nextNum = 44 + orders.length - INITIAL_ORDERS.length;
    const idPesanan = `SG-0${nextNum}`;
    const newOrder = {
      idPesanan,
      kodeQR: `QR-${idPesanan}`,
      pelanggan: 'Nabila Putri',
      noHp: '0812-9876-5432',
      alamatJemput: alamatJemput.trim(),
      alamatAntar: (alamatAntar || alamatJemput).trim(),
      slotId: slotJemput.id,
      slotLabel: slotJemput.label,
      slotAntarId: slotAntar.id,
      slotAntarLabel: slotAntar.label,
      catatan: catatan?.trim() || '',
      beratKg: null,
      tarifPerKg: activeRate.tarifPerKg,
      totalHarga: null,
      noInvoice: null,
      metodeBayar: null,
      statusBayar: 'BELUM_TERBIT',
      status: 'MENUNGGU_PENJEMPUTAN',
      jarakKm: 1.1,
      waktuDibuat: nowWib(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSlots((prev) =>
      prev.map((s) => (s.id === slotJemput.id ? { ...s, terisi: s.terisi + 1 } : s))
    );
    pushNotif(
      'EV-01 • PESANAN BARU',
      `Pesanan #${idPesanan} Terkonfirmasi`,
      `Jemput ${slotJemput.label} • Antar ${slotAntar.label}. Tugas dikirim ke Kurir ${kurir.nama} (FR-4).`,
      idPesanan
    );
    return { ok: true, order: newOrder };
  };

  // FR-20, BR-1.2, TC-02
  const rescheduleOrder = (orderId, newSlotId, newAlamat) => {
    if (kurir.statusKurir === 'DALAM_PERJALANAN') {
      return {
        ok: false,
        code: 'TC-02 / BR-1.2',
        message:
          'Ubah jadwal dikunci (BR-1.2): Kurir sedang berstatus DALAM_PERJALANAN menuju lokasi Anda.',
      };
    }
    const slot = slots.find((s) => s.id === newSlotId);
    if (!slot || slot.terisi >= slot.kuota) {
      return { ok: false, message: 'Slot jadwal tujuan penuh atau tidak valid.' };
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.idPesanan === orderId
          ? {
              ...o,
              slotId: slot.id,
              slotLabel: slot.label,
              alamatJemput: newAlamat?.trim() || o.alamatJemput,
            }
          : o
      )
    );
    pushNotif(
      'FR-20 • JADWAL DIPERBARUI',
      `Jadwal #${orderId} Diubah`,
      `Slot penjemputan diperbarui ke ${slot.label}.`,
      orderId
    );
    return { ok: true, message: `Jadwal pesanan #${orderId} berhasil diperbarui ke ${slot.label}.` };
  };

  // Kurir status toggle
  const toggleCourierStatus = () => {
    setKurir((prev) => ({
      ...prev,
      statusKurir: prev.statusKurir === 'TERSEDIA' ? 'DALAM_PERJALANAN' : 'TERSEDIA',
    }));
  };

  // UC-02, FR-7, FR-8, BR-1.3, TC-03
  const verifyQRPickup = (orderId, qrInput) => {
    const order = orders.find((o) => o.idPesanan === orderId);
    if (!order) return { ok: false, message: 'Pesanan tidak ditemukan.' };
    const clean = (qrInput || '').trim().toUpperCase();
    if (!clean || (clean !== order.kodeQR && clean !== order.idPesanan)) {
      return {
        ok: false,
        code: 'BR-1.3',
        message: `Kode QR/ID "${qrInput || '(kosong)'}" tidak valid untuk #${order.idPesanan}. Status tetap MENUNGGU_PENJEMPUTAN.`,
      };
    }
    setOrders((prev) =>
      prev.map((o) => (o.idPesanan === orderId ? { ...o, status: 'DIJEMPUT' } : o))
    );
    pushNotif(
      'DIJEMPUT • FR-8 & EV-03',
      `Tas ${order.kodeQR} Telah Dijemput`,
      `Kurir ${kurir.nama} memverifikasi tas pakaian Anda menuju gerai SteamGo.`,
      orderId
    );
    return {
      ok: true,
      message: `Verifikasi ${order.kodeQR} valid! Status berubah ke DIJEMPUT dan notifikasi FR-8 terkirim.`,
    };
  };

  // UC-03, FR-9, FR-22
  const startIroning = (orderId) => {
    setOrders((prev) =>
      prev.map((o) => (o.idPesanan === orderId ? { ...o, status: 'DIPROSES' } : o))
    );
    pushNotif(
      'DIPROSES • FR-22 (AUDIT T-04)',
      `Pesanan #${orderId} Sedang Disetrika Uap`,
      'Pakaian Anda sedang diproses standar tanpa surcharge jenis kain (BR-2.1).',
      orderId
    );
    return { ok: true, message: `Pesanan #${orderId} masuk DIPROSES & notifikasi FR-22 terkirim.` };
  };

  // UC-04, FR-10..FR-13, BR-3.1, TC-04
  const weighAndPublishInvoice = (orderId, rawWeight) => {
    const parsed = Number(String(rawWeight).replace(',', '.'));
    if (!rawWeight || Number.isNaN(parsed) || parsed <= 0) {
      return {
        ok: false,
        code: 'FR-10',
        message: 'Validasi FR-10: Berat pakaian wajib berupa angka lebih besar dari 0 kg.',
      };
    }
    const totalHarga = Math.round(parsed * activeRate.tarifPerKg);
    const noInvoice = `INV-${orderId.replace('SG-', '')}`;
    setOrders((prev) =>
      prev.map((o) =>
        o.idPesanan === orderId
          ? {
              ...o,
              beratKg: parsed,
              tarifPerKg: activeRate.tarifPerKg,
              totalHarga,
              noInvoice,
              statusBayar: 'MENUNGGU',
              status: 'MENUNGGU_PEMBAYARAN',
            }
          : o
      )
    );
    pushNotif(
      'E-INVOICE TERBIT • FR-13',
      `Tagihan #${noInvoice} — ${formatRupiah(totalHarga)}`,
      `${parsed} kg × ${formatRupiah(activeRate.tarifPerKg)} = ${formatRupiah(totalHarga)} (BR-3.1). Bayar untuk mengaktifkan pengantaran.`,
      orderId
    );
    return {
      ok: true,
      noInvoice,
      totalHarga,
      message: `E-Invoice #${noInvoice} (${formatRupiah(totalHarga)}) diterbitkan. Status: MENUNGGU_PEMBAYARAN (FR-13).`,
    };
  };

  // UC-05, FR-14, FR-15, BR-4.1
  const processPayment = (orderId, method, simulateFail = false) => {
    const order = orders.find((o) => o.idPesanan === orderId);
    if (!order) return { ok: false, message: 'Pesanan tidak ditemukan.' };
    if (simulateFail) {
      return {
        ok: false,
        code: 'BR-4.1',
        message:
          'Simulasi Gagal Bayar: Callback Payment Gateway gagal. Status dipertahankan pada MENUNGGU_PEMBAYARAN dan rute antar tetap tertahan.',
      };
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.idPesanan === orderId
          ? {
              ...o,
              metodeBayar: method,
              statusBayar: 'LUNAS',
              status: 'SIAP_DIANTAR',
            }
          : o
      )
    );
    pushNotif(
      'LUNAS → SIAP_DIANTAR • EV-05/06',
      `Pembayaran #${order.noInvoice} Tervalidasi`,
      `${formatRupiah(order.totalHarga)} via ${method}. Pesanan kini tampil di rute pengantaran Kurir (FR-16).`,
      orderId
    );
    return {
      ok: true,
      message: `Pembayaran ${formatRupiah(order.totalHarga)} via ${method} LUNAS! Status otomatis menjadi SIAP_DIANTAR.`,
    };
  };

  // UC-05, FR-17, EV-07
  const completeDelivery = (orderId) => {
    setOrders((prev) =>
      prev.map((o) => (o.idPesanan === orderId ? { ...o, status: 'SELESAI' } : o))
    );
    pushNotif(
      'SELESAI • EV-07',
      `Pesanan #${orderId} Selesai Diantar`,
      `Terima kasih telah menggunakan layanan setrika uap SteamGo.`,
      orderId
    );
    return { ok: true, message: `Pengantaran #${orderId} selesai (SELESAI).` };
  };

  // FR-21, CLS-05 TarifDasar.perbarui()
  const updateBaseRate = (rawRate) => {
    const num = Number(rawRate);
    if (!rawRate || Number.isNaN(num) || num <= 0) {
      return { ok: false, message: 'Tarif dasar per kg wajib berupa angka lebih besar dari Rp 0.' };
    }
    const nextId = `TRF-00${rates.length + 1}`;
    setRates((prev) => [
      { idTarif: nextId, tarifPerKg: num, berlakuSejak: '10 Des 2026 (Aktif)', aktif: true },
      ...prev.map((r) => ({ ...r, aktif: false })),
    ]);
    return { ok: true, message: `Tarif dasar berhasil diperbarui menjadi ${formatRupiah(num)} / kg (${nextId}).` };
  };

  // UC-06, FR-18, BR-5.1, EV-08
  const runDailyCloseBook = (simulateZeroDay = false) => {
    const paidToday = simulateZeroDay
      ? []
      : orders.filter((o) => o.statusBayar === 'LUNAS');
    const total = paidToday.reduce((sum, o) => sum + (o.totalHarga || 0), 0);
    const entry = {
      id: `LAP-${Date.now()}`,
      tanggal: simulateZeroDay
        ? 'Simulasi Hari Tanpa Transaksi (23:59 WIB)'
        : 'Kamis, 10 Des 2026 (Tutup Buku Hari Ini)',
      jumlahPesanan: paidToday.length,
      totalPendapatan: total,
      waktuTutupBuku: '23:59 WIB',
      transaksi: paidToday.map((o) => ({
        noInvoice: o.noInvoice,
        pelanggan: o.pelanggan,
        beratKg: o.beratKg,
        metode: o.metodeBayar || 'QRIS',
        total: o.totalHarga,
      })),
    };
    setReports((prev) => [entry, ...prev]);
    return {
      ok: true,
      entry,
      message: `Tutup Buku 23:59 WIB berhasil (${entry.jumlahPesanan} pesanan • ${formatRupiah(entry.totalPendapatan)}). Auto-backup NFR-07 tersimpan.`,
    };
  };

  return (
    <SteamGoContext.Provider
      value={{
        role,
        slots,
        orders,
        notifications,
        reports,
        rates,
        activeRate,
        kurir,
        login,
        switchRole,
        logout,
        createOrder,
        rescheduleOrder,
        toggleCourierStatus,
        verifyQRPickup,
        startIroning,
        weighAndPublishInvoice,
        processPayment,
        completeDelivery,
        updateBaseRate,
        runDailyCloseBook,
      }}
    >
      {children}
    </SteamGoContext.Provider>
  );
}

export const useSteamGo = () => useContext(SteamGoContext);
