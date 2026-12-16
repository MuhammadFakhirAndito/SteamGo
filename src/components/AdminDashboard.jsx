import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { useSteamGo, formatRupiah } from '../context/SteamGoContext';

export default function AdminDashboard() {
  const {
    orders,
    reports,
    rates,
    activeRate,
    startIroning,
    weighAndPublishInvoice,
    updateBaseRate,
    runDailyCloseBook,
    logout,
  } = useSteamGo();

  const [menu, setMenu] = useState('dashboard'); // dashboard | ironing | weigh | rates | archive
  const [queueFilter, setQueueFilter] = useState('ALL');
  const [selectedWeighId, setSelectedWeighId] = useState(
    orders.find((o) => o.status === 'DIPROSES')?.idPesanan || orders[0]?.idPesanan
  );
  const [weightInput, setWeightInput] = useState('3.5');
  const [weighFeedback, setWeighFeedback] = useState(null);

  const [newRateInput, setNewRateInput] = useState(String(activeRate.tarifPerKg));
  const [rateFeedback, setRateFeedback] = useState(null);

  const [selectedReportId, setSelectedReportId] = useState(reports[0]?.id);
  const [archiveFeedback, setArchiveFeedback] = useState(null);
  const [ironFeedback, setIronFeedback] = useState(null);

  const paidOrders = orders.filter((o) => o.statusBayar === 'LUNAS');
  const todayRevenue = paidOrders.reduce((s, o) => s + (o.totalHarga || 0), 0);
  const weighableOrders = orders.filter((o) => o.status === 'DIPROSES');
  const pickedUpOrders = orders.filter((o) => o.status === 'DIJEMPUT');

  const currentWeighOrder =
    weighableOrders.find((o) => o.idPesanan === selectedWeighId) || weighableOrders[0];
  const parsedWeight = Number(String(weightInput).replace(',', '.'));
  const validWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0;
  const previewTotal = validWeight ? Math.round(parsedWeight * activeRate.tarifPerKg) : 0;

  const currentReport =
    reports.find((r) => r.id === selectedReportId) || reports[0];

  const openWeighFor = (id) => {
    setSelectedWeighId(id);
    setWeighFeedback(null);
    setMenu('weigh');
  };

  const handlePublishInvoice = (overrideWeight) => {
    if (!currentWeighOrder) return;
    const val = overrideWeight !== undefined ? overrideWeight : weightInput;
    const res = weighAndPublishInvoice(currentWeighOrder.idPesanan, val);
    setWeighFeedback({ type: res.ok ? 'success' : 'error', text: res.message });
  };

  const handleUpdateRate = (e) => {
    e.preventDefault();
    const res = updateBaseRate(newRateInput);
    setRateFeedback({ type: res.ok ? 'success' : 'error', text: res.message });
  };

  const handleCloseBook = (zeroDay = false) => {
    const res = runDailyCloseBook(zeroDay);
    setSelectedReportId(res.entry.id);
    setArchiveFeedback(res.message);
  };

  const filteredDashboardOrders = orders.filter((o) => {
    if (queueFilter === 'ALL') return true;
    return o.status === queueFilter;
  });

  const navItems = [
    { id: 'dashboard', label: 'Dashboard & Laporan', icon: 'solar:widget-2-linear' },
    { id: 'ironing', label: 'Antrean Penyetrikaan', icon: 'solar:steam-linear', fallbackIcon: 'solar:t-shirt-linear' },
    { id: 'weigh', label: 'Timbang & E-Invoice', icon: 'solar:scale-linear' },
    { id: 'rates', label: 'Kelola Tarif Dasar', icon: 'solar:tag-price-linear' },
    { id: 'archive', label: 'Arsip Tutup Buku', icon: 'solar:archive-minimalistic-linear' },
  ];

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#FAF7F2] relative overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[#C1A673]/20 blur-3xl"
      />

      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Frosted Glass Sidebar */}
        <aside className="lg:col-span-3">
          <div className="glass-card rounded-[36px] p-5 flex flex-col justify-between gap-6 lg:sticky lg:top-20">
            <div className="space-y-6">
              <div className="px-2 pt-1">
                <p className="eyebrow text-[#7A602E]">ADMIN &amp; PEMILIK</p>
                <h2 className="text-2xl tracking-wide text-[#23201E] mt-0.5">SteamGo</h2>
              </div>

              <nav aria-label="Menu Pemilik Admin" className="space-y-1.5">
                {navItems.map((item) => {
                  const active = menu === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMenu(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full min-h-[44px] px-4 rounded-full text-sm flex items-center gap-3 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#C1A673]/20 text-[#7A602E] font-semibold'
                          : 'text-[#4A4542] hover:bg-[#F0EAE1]'
                      }`}
                    >
                      <span
                        className={`size-2 rounded-full ${
                          active ? 'bg-[#C1A673]' : 'bg-transparent'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-3">
              <div className="rounded-[24px] bg-[#F0EAE1] p-4 space-y-1">
                <p className="eyebrow text-[#7A602E]">AUTO TUTUP BUKU (BR-5.1)</p>
                <p className="text-xs font-medium text-[#23201E]">Setiap Pukul 23:59 WIB</p>
                <p className="text-xs text-[#6B645C]">
                  Auto-backup harian aktif (NFR-07) • Role: PemilikAdmin
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="w-full h-11 rounded-full bg-[#8C4A4A]/10 border border-[#8C4A4A]/30 text-[11px] uppercase tracking-[0.16em] font-bold text-[#8C4A4A] hover:bg-[#8C4A4A]/15 cursor-pointer"
              >
                Keluar Sesi (Logout)
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <section className="lg:col-span-9 space-y-6">
          {/* Top Header Bar */}
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="eyebrow text-[#6B645C]">
                KAMIS, 10 DESEMBER 2026 • 14.30 WIB • AKSES PEMILIK/ADMIN
              </p>
              <h1 className="text-2xl sm:text-3xl tracking-wide text-[#23201E] mt-1">
                {menu === 'dashboard' && 'Dashboard Operasional & Laporan Harian'}
                {menu === 'ironing' && 'Antrean Penyetrikaan Uap (UC-03)'}
                {menu === 'weigh' && 'Penimbangan & Penerbitan E-Invoice (UC-04)'}
                {menu === 'rates' && 'Pengelolaan Tarif Dasar per Kg (FR-21)'}
                {menu === 'archive' && 'Arsip Tutup Buku 23:59 WIB (UC-06)'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMenu('rates')}
                className="h-12 px-5 rounded-full bg-white border border-[#EBE3D5] hover:border-[#C1A673] text-[11px] uppercase tracking-[0.14em] font-bold text-[#23201E] cursor-pointer"
              >
                TARIF: {formatRupiah(activeRate.tarifPerKg)} / KG
              </button>
              <button
                type="button"
                onClick={() => setMenu('weigh')}
                className="h-12 px-6 rounded-full btn-primary-gold text-xs font-medium flex items-center gap-2 cursor-pointer"
              >
                <span>Timbang &amp; Terbitkan Tagihan</span>
                <Icon icon="solar:arrow-right-linear" className="size-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* ===== VIEW 1: DASHBOARD & LAPORAN ===== */}
          {menu === 'dashboard' && (
            <>
              {/* 4 KPI Glass Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    eyebrow: 'PESANAN HARI INI',
                    value: `${orders.length} Pesanan`,
                    meta: `${paidOrders.length} Lunas • ${orders.length - paidOrders.length} Proses`,
                    accent: true,
                  },
                  {
                    eyebrow: 'PENDAPATAN LUNAS (WIB)',
                    value: formatRupiah(todayRevenue),
                    meta: 'Tervalidasi Payment Gateway',
                  },
                  {
                    eyebrow: 'KETEPATAN ANTAR (KPI)',
                    value: '96,4%',
                    meta: 'Melampaui target >= 95%',
                    accent: true,
                  },
                  {
                    eyebrow: 'SALAH HITUNG HARGA',
                    value: '0 Kasus',
                    meta: 'Rekap otomatis <= 5 mnt/hari',
                  },
                ].map((k) => (
                  <div key={k.eyebrow} className="glass-card rounded-[32px] p-5 space-y-1.5">
                    <p className="eyebrow text-[#6B645C]">{k.eyebrow}</p>
                    <p className="font-[Raleway] text-2xl sm:text-3xl text-[#23201E]">
                      {k.value}
                    </p>
                    <p className={`text-xs ${k.accent ? 'text-[#7A602E] font-medium' : 'text-[#6B645C]'}`}>
                      {k.meta}
                    </p>
                  </div>
                ))}
              </div>

              {/* Main 2-Column Dashboard Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Active Queue */}
                <div className="xl:col-span-7 glass-card rounded-[36px] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="eyebrow text-[#6B645C]">UC-03 • ANTREAN PENYETRIKAAN</p>
                      <h2 className="text-xl text-[#23201E] mt-0.5">Kelola Pesanan Aktif</h2>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['ALL', 'DIJEMPUT', 'DIPROSES', 'MENUNGGU_PEMBAYARAN'].map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setQueueFilter(f)}
                          className={`min-h-[32px] px-3 rounded-full text-[11px] uppercase tracking-[0.1em] font-bold cursor-pointer ${
                            queueFilter === f
                              ? 'bg-[#C1A673] text-[#23201E]'
                              : 'bg-[#F0EAE1] text-[#4A4542]'
                          }`}
                        >
                          {f === 'ALL' ? 'SEMUA' : f === 'MENUNGGU_PEMBAYARAN' ? 'TAGIHAN' : f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {filteredDashboardOrders.slice(0, 6).map((o) => (
                      <div
                        key={o.idPesanan}
                        className="rounded-[24px] bg-[#FAF7F2] border border-[#EBE3D5]/70 p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-[Raleway] text-base font-medium text-[#23201E]">
                            #{o.idPesanan} • {o.pelanggan}
                          </p>
                          <p className="text-xs text-[#6B645C] mt-0.5">
                            {o.kodeQR} • {o.beratKg ? `${o.beratKg} kg • ${formatRupiah(o.totalHarga)}` : `Slot ${o.slotLabel}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.1em] font-bold ${
                              o.status === 'MENUNGGU_PEMBAYARAN'
                                ? 'bg-[#8C4A4A]/10 text-[#8C4A4A]'
                                : o.status === 'SIAP_DIANTAR' || o.status === 'SELESAI'
                                ? 'bg-[#C1A673] text-[#23201E]'
                                : 'bg-[#C1A673]/15 text-[#7A602E]'
                            }`}
                          >
                            {o.status}
                          </span>

                          {o.status === 'DIJEMPUT' && (
                            <button
                              type="button"
                              onClick={() => startIroning(o.idPesanan)}
                              className="h-9 px-3.5 rounded-full bg-white border border-[#EBE3D5] hover:border-[#C1A673] text-[11px] uppercase tracking-[0.1em] font-bold text-[#23201E] cursor-pointer"
                            >
                              Mulai Setrika
                            </button>
                          )}

                          {o.status === 'DIPROSES' && (
                            <button
                              type="button"
                              onClick={() => openWeighFor(o.idPesanan)}
                              className="h-9 px-3.5 rounded-full btn-primary-gold text-[11px] uppercase tracking-[0.1em] font-bold cursor-pointer"
                            >
                              Timbang &amp; Tagih →
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Column: 7-Day Revenue Chart & Close Book Log */}
                <div className="xl:col-span-5 glass-card rounded-[36px] p-6 space-y-5">
                  <div>
                    <p className="eyebrow text-[#6B645C]">UC-06 • LAPORAN HARIAN (TC-06)</p>
                    <h2 className="text-xl text-[#23201E] mt-0.5">Pendapatan 7 Hari Terakhir</h2>
                  </div>

                  {/* Minimalist Editorial Bar Chart */}
                  <div className="rounded-[24px] bg-[#FAF7F2] border border-[#EBE3D5]/70 p-4 h-44 flex items-end justify-between gap-2">
                    {[
                      { day: 'Sen', h: 60 },
                      { day: 'Sel', h: 12, zero: true },
                      { day: 'Rab', h: 82 },
                      { day: 'Kam', h: 100, active: true },
                      { day: 'Jum', h: 70 },
                      { day: 'Sab', h: 88 },
                    ].map((b) => (
                      <div key={b.day} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5">
                        <div
                          className={`w-full max-w-[34px] rounded-xl transition-all ${
                            b.active
                              ? 'bg-[#C1A673] shadow-[0_4px_12px_rgba(193,166,115,0.35)]'
                              : b.zero
                              ? 'bg-[#EBE3D5]'
                              : 'bg-[#F0EAE1]'
                          }`}
                          style={{ height: `${b.h}%` }}
                        />
                        <span
                          className={`text-[11px] font-semibold ${
                            b.active ? 'text-[#7A602E]' : 'text-[#6B645C]'
                          }`}
                        >
                          {b.day}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Recent Close Book Logs */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="eyebrow text-[#6B645C]">TUTUP BUKU 23:59 WIB</p>
                      <button
                        type="button"
                        onClick={() => setMenu('archive')}
                        className="eyebrow text-[#7A602E] hover:underline cursor-pointer"
                      >
                        LIHAT ARSIP →
                      </button>
                    </div>
                    {reports.slice(0, 3).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setSelectedReportId(r.id);
                          setMenu('archive');
                        }}
                        className={`w-full text-left rounded-2xl p-3.5 flex items-center justify-between gap-2 cursor-pointer ${
                          r.jumlahPesanan === 0 ? 'bg-[#F0EAE1]' : 'bg-[#FAF7F2]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-medium text-[#23201E]">{r.tanggal}</p>
                          <p className="text-xs text-[#6B645C]">
                            {r.jumlahPesanan} pesanan • {r.waktuTutupBuku}
                          </p>
                        </div>
                        <span className="font-[Raleway] text-base font-medium text-[#23201E]">
                          {formatRupiah(r.totalPendapatan)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ===== VIEW 2: ANTREAN PENYETRIKAAN (UC-03, FR-9, FR-22) ===== */}
          {menu === 'ironing' && (
            <div className="glass-card rounded-[36px] p-6 space-y-5">
              <div>
                <p className="eyebrow text-[#6B645C]">
                  DIJEMPUT → DIPROSES (TANPA SURCHARGE KAIN • BR-2.1)
                </p>
                <p className="text-sm text-[#4A4542] mt-1">
                  Menekan <strong>Mulai Setrika (FR-9)</strong> mengubah status ke <code>DIPROSES</code> dan otomatis mengirim push notification <code>FR-22</code> ke Pelanggan.
                </p>
              </div>

              {ironFeedback && (
                <div className="rounded-2xl bg-[#C1A673]/15 p-3.5 text-xs text-[#7A602E]">
                  {ironFeedback}
                </div>
              )}

              <div className="space-y-3">
                {[...pickedUpOrders, ...weighableOrders].map((o) => (
                  <div
                    key={o.idPesanan}
                    className="rounded-[28px] bg-[#FAF7F2] border border-[#EBE3D5] p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-[Raleway] text-lg font-medium text-[#23201E]">
                        #{o.idPesanan} • {o.pelanggan}
                      </p>
                      <p className="text-xs text-[#6B645C] mt-0.5">
                        Tas {o.kodeQR} • {o.catatan || 'Pakaian standar tanpa biaya tambahan kain (BR-2.1)'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] font-bold">
                        {o.status}
                      </span>
                      {o.status === 'DIJEMPUT' ? (
                        <button
                          type="button"
                          onClick={() => {
                            const res = startIroning(o.idPesanan);
                            setIronFeedback(res.message);
                          }}
                          className="h-11 px-5 rounded-full btn-primary-gold text-[11px] uppercase tracking-[0.14em] font-bold cursor-pointer"
                        >
                          Mulai Setrika (FR-9)
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openWeighFor(o.idPesanan)}
                          className="h-11 px-5 rounded-full bg-white border border-[#EBE3D5] hover:border-[#C1A673] text-[11px] uppercase tracking-[0.14em] font-bold text-[#23201E] cursor-pointer"
                        >
                          Lanjut Timbang (UC-04) →
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===== VIEW 3: TIMBANG & E-INVOICE (UC-04, FR-10..FR-13, TC-04) ===== */}
          {menu === 'weigh' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-7 glass-card rounded-[36px] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="eyebrow text-[#6B645C]">FORM TIMBANG OTOMATIS (FR-10..11)</p>
                  {currentWeighOrder && (
                    <span className="px-3 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] font-bold">
                      #{currentWeighOrder.idPesanan} • DIPROSES
                    </span>
                  )}
                </div>

                {weighableOrders.length === 0 ? (
                  <div className="rounded-2xl bg-[#F0EAE1] p-5 text-sm text-[#4A4542]">
                    Tidak ada pesanan berstatus <code>DIPROSES</code>. Ubah status pesanan <code>DIJEMPUT</code> di menu Antrean Penyetrikaan terlebih dahulu.
                  </div>
                ) : (
                  <>
                    {/* Order selector */}
                    <div className="flex flex-wrap gap-2">
                      {weighableOrders.map((o) => (
                        <button
                          key={o.idPesanan}
                          type="button"
                          onClick={() => {
                            setSelectedWeighId(o.idPesanan);
                            setWeighFeedback(null);
                          }}
                          className={`min-h-[36px] px-4 rounded-full text-xs font-medium cursor-pointer ${
                            currentWeighOrder?.idPesanan === o.idPesanan
                              ? 'bg-[#C1A673] text-[#23201E]'
                              : 'bg-[#F0EAE1] text-[#4A4542]'
                          }`}
                        >
                          #{o.idPesanan} — {o.pelanggan}
                        </button>
                      ))}
                    </div>

                    {/* Weight Input Box (DEF-002: inline red border + error state when empty or <= 0) */}
                    <label
                      className={`block rounded-[28px] bg-[#FAF7F2] border-[1.5px] p-5 transition-colors ${
                        !validWeight ? 'border-[#8C4A4A]' : 'border-[#C1A673]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`eyebrow ${
                            !validWeight ? 'text-[#8C4A4A]' : 'text-[#6B645C]'
                          }`}
                        >
                          INPUT BERAT BERSIH PAKAIAN (KG) • VALIDASI &gt; 0
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            !validWeight
                              ? 'bg-[#8C4A4A]/15 text-[#8C4A4A]'
                              : 'bg-[#C1A673]/15 text-[#7A602E]'
                          }`}
                        >
                          {!validWeight ? 'TIDAK VALID (<= 0)' : 'VALID (> 0 KG)'}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-2 mt-2">
                        <input
                          type="number"
                          step="0.1"
                          value={weightInput}
                          onChange={(e) => {
                            setWeightInput(e.target.value);
                            setWeighFeedback(null);
                          }}
                          className={`w-36 bg-transparent font-[Raleway] text-4xl focus:outline-none ${
                            !validWeight ? 'text-[#8C4A4A]' : 'text-[#23201E]'
                          }`}
                        />
                        <span className="font-[Raleway] text-xl text-[#6B645C]">kg</span>
                      </div>
                    </label>

                    {(!validWeight || weighFeedback) && (
                      <div
                        role="alert"
                        className={`rounded-2xl p-3.5 text-xs leading-relaxed ${
                          !validWeight || weighFeedback?.type === 'error'
                            ? 'bg-[#8C4A4A]/10 text-[#8C4A4A] border border-[#8C4A4A]/30'
                            : 'bg-[#C1A673]/15 text-[#7A602E]'
                        }`}
                      >
                        {weighFeedback?.text ||
                          'Error FR-10 (DEF-002): Berat pakaian tidak boleh kosong, 0, atau angka negatif. Tombol Terbitkan E-Invoice dinonaktifkan hingga berat valid > 0 kg.'}
                      </div>
                    )}

                    {/* Auto Calculation Tonal Box (BR-3.1) */}
                    <div className="rounded-[28px] bg-[#F0EAE1] p-5 space-y-2.5 text-sm">
                      <p className="eyebrow text-[#6B645C]">
                        KALKULASI TAGIHAN OTOMATIS (BR-3.1 &amp; TC-04)
                      </p>
                      <div className="flex justify-between">
                        <span className="text-[#4A4542]">
                          Berat × Tarif Aktif ({validWeight ? parsedWeight : 0} kg ×{' '}
                          {formatRupiah(activeRate.tarifPerKg)})
                        </span>
                        <span className="font-medium text-[#23201E]">
                          {formatRupiah(previewTotal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#4A4542]">Surcharge Jenis Kain (BR-2.1)</span>
                        <span className="font-medium text-[#7A602E]">Rp 0 (Standar)</span>
                      </div>
                      <div className="border-t border-[#EBE3D5] pt-3 flex items-center justify-between">
                        <span className="font-[Raleway] text-lg font-medium text-[#23201E]">
                          Total Tagihan E-Invoice
                        </span>
                        <span className="font-[Raleway] text-2xl text-[#23201E]">
                          {formatRupiah(previewTotal)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        disabled={!validWeight}
                        onClick={() => handlePublishInvoice()}
                        className={`flex-1 h-14 px-6 rounded-full text-sm font-medium transition-all ${
                          validWeight
                            ? 'btn-primary-gold cursor-pointer'
                            : 'bg-[#F2EFEA] border border-[#EBE3D5] text-[#6B645C] opacity-80 cursor-not-allowed'
                        }`}
                      >
                        {validWeight
                          ? 'Terbitkan E-Invoice → MENUNGGU_PEMBAYARAN'
                          : 'Terbitkan E-Invoice (Dinonaktifkan • DEF-002)'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWeightInput('0');
                          handlePublishInvoice('0');
                        }}
                        className="h-14 px-5 rounded-full bg-white border border-[#EBE3D5] text-[11px] uppercase tracking-[0.14em] font-bold text-[#8C4A4A] cursor-pointer"
                      >
                        Uji 0 kg (DEF-002)
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Right Column: Live E-Invoice Preview */}
              <div className="xl:col-span-5 space-y-5">
                <div className="glass-card rounded-[36px] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="eyebrow text-[#7A602E]">PRATINJAU E-INVOICE (EV-04)</p>
                    <span className="text-xs font-semibold text-[#6B645C]">
                      #{currentWeighOrder ? `INV-${currentWeighOrder.idPesanan.replace('SG-', '')}` : 'INV-—'}
                    </span>
                  </div>
                  <p className="font-[Raleway] text-3xl text-[#23201E]">
                    {formatRupiah(previewTotal)}
                  </p>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] font-bold">
                    STATUS: MENUNGGU_PEMBAYARAN
                  </span>
                  <p className="text-xs text-[#4A4542] leading-relaxed border-t border-[#EBE3D5] pt-3">
                    Sesuai Audit T-01 &amp; BR-4.1: Status berubah menjadi{' '}
                    <strong>MENUNGGU_PEMBAYARAN</strong> (bukan Siap Diantar) hingga Payment Gateway
                    memvalidasi <strong>LUNAS</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ===== VIEW 4: KELOLA TARIF DASAR (FR-21, CLS-05) ===== */}
          {menu === 'rates' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <form
                onSubmit={handleUpdateRate}
                className="xl:col-span-6 glass-card rounded-[36px] p-6 space-y-5"
              >
                <p className="eyebrow text-[#7A602E]">TARIFDASAR.AMBILTARIFAKTIF()</p>
                <p className="font-[Raleway] text-4xl text-[#23201E]">
                  {formatRupiah(activeRate.tarifPerKg)} / kg
                </p>
                <p className="text-xs text-[#4A4542] leading-relaxed">
                  Berlaku sejak {activeRate.berlakuSejak} • Seluruh jenis kain (nilon, katun, sutra)
                  diproses standar tanpa surcharge (BR-2.1).
                </p>

                <label className="block rounded-[24px] bg-[#FAF7F2] border-[1.5px] border-[#C1A673]/60 p-4">
                  <span className="eyebrow text-[#6B645C]">TARIF DASAR BARU (RP / KG)</span>
                  <input
                    type="number"
                    step="500"
                    value={newRateInput}
                    onChange={(e) => setNewRateInput(e.target.value)}
                    className="w-full mt-1 bg-transparent font-[Raleway] text-2xl text-[#23201E] focus:outline-none"
                  />
                </label>

                {rateFeedback && (
                  <div
                    role="alert"
                    className={`rounded-2xl p-3 text-xs ${
                      rateFeedback.type === 'error'
                        ? 'bg-[#8C4A4A]/10 text-[#8C4A4A]'
                        : 'bg-[#C1A673]/15 text-[#7A602E]'
                    }`}
                  >
                    {rateFeedback.text}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full h-14 rounded-full btn-primary-gold text-sm font-medium cursor-pointer"
                >
                  Simpan &amp; Perbarui Tarif (TarifDasar.perbarui)
                </button>
              </form>

              <div className="xl:col-span-6 glass-card rounded-[36px] p-6 space-y-4">
                <p className="eyebrow text-[#6B645C]">RIWAYAT PERUBAHAN TARIF (CLS-05)</p>
                <h2 className="text-xl text-[#23201E]">Log Tarif Berlaku</h2>
                <div className="space-y-3">
                  {rates.map((r) => (
                    <div
                      key={r.idTarif}
                      className={`rounded-[24px] p-4 flex items-center justify-between gap-3 ${
                        r.aktif
                          ? 'bg-[#FAF7F2] border border-[#C1A673]/60'
                          : 'bg-[#FAF7F2]'
                      }`}
                    >
                      <div>
                        <p className="font-[Raleway] text-lg font-medium text-[#23201E]">
                          {formatRupiah(r.tarifPerKg)} / kg
                        </p>
                        <p className="text-xs text-[#6B645C]">
                          {r.berlakuSejak} • ID: {r.idTarif}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.12em] font-bold ${
                          r.aktif
                            ? 'bg-[#C1A673] text-[#23201E]'
                            : 'bg-[#F0EAE1] text-[#6B645C]'
                        }`}
                      >
                        {r.aktif ? 'AKTIF' : 'ARSIP'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ===== VIEW 5: ARSIP TUTUP BUKU 23:59 WIB (UC-06, FR-18, BR-5.1) ===== */}
          {menu === 'archive' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleCloseBook(false)}
                  className="h-12 px-6 rounded-full btn-primary-gold text-xs font-medium cursor-pointer"
                >
                  Jalankan Simulasi Tutup Buku 23:59 WIB (EV-08)
                </button>
                <button
                  type="button"
                  onClick={() => handleCloseBook(true)}
                  className="h-12 px-5 rounded-full bg-white border border-[#EBE3D5] hover:border-[#C1A673] text-[11px] uppercase tracking-[0.14em] font-bold text-[#23201E] cursor-pointer"
                >
                  Simulasi Hari Tanpa Transaksi (Rp 0 • FR-18)
                </button>
              </div>

              {archiveFeedback && (
                <div className="rounded-2xl bg-[#C1A673]/15 p-3.5 text-xs text-[#7A602E]">
                  {archiveFeedback}
                </div>
              )}

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-6 glass-card rounded-[36px] p-6 space-y-3">
                  <p className="eyebrow text-[#6B645C]">LAPORAN HARIAN (CLS-08)</p>
                  {reports.map((r) => {
                    const selected = currentReport?.id === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedReportId(r.id)}
                        className={`w-full text-left rounded-[24px] p-4 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#FAF7F2] border-[1.5px] border-[#C1A673]'
                            : r.jumlahPesanan === 0
                            ? 'bg-[#F0EAE1]'
                            : 'bg-[#FAF7F2]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#23201E]">{r.tanggal}</p>
                          <p className="text-xs text-[#6B645C]">
                            {r.jumlahPesanan} pesanan lunas • Tutup {r.waktuTutupBuku}
                          </p>
                        </div>
                        <span className="font-[Raleway] text-lg font-medium text-[#23201E]">
                          {formatRupiah(r.totalPendapatan)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="xl:col-span-6 glass-card rounded-[36px] p-6 space-y-4">
                  {currentReport && (
                    <>
                      <p className="eyebrow text-[#7A602E]">
                        DETAIL TRANSAKSI LUNAS • {currentReport.tanggal.toUpperCase()}
                      </p>
                      <h2 className="text-2xl text-[#23201E]">
                        {formatRupiah(currentReport.totalPendapatan)} ({currentReport.jumlahPesanan}{' '}
                        Pesanan)
                      </h2>
                      <p className="text-xs text-[#4A4542]">
                        Auto-backup tersimpan pukul {currentReport.waktuTutupBuku} (NFR-07) • EV-08
                      </p>
                      <div className="rounded-[24px] bg-[#F0EAE1] p-5 space-y-2.5 text-xs">
                        {currentReport.transaksi.length === 0 ? (
                          <p className="text-[#4A4542]">
                            Tidak ada transaksi pada tanggal ini. Sistem tetap membuat laporan harian
                            bernilai Rp 0 secara otomatis pada 23:59 WIB (FR-18 &amp; Alternative Flow).
                          </p>
                        ) : (
                          currentReport.transaksi.map((t, i) => (
                            <div
                              key={`${t.noInvoice}-${i}`}
                              className="flex items-center justify-between gap-2 border-b border-[#EBE3D5] last:border-none pb-2 last:pb-0"
                            >
                              <span className="font-medium text-[#23201E]">
                                #{t.noInvoice} • {t.pelanggan} ({t.beratKg} kg • {t.metode})
                              </span>
                              <span className="font-semibold text-[#23201E]">
                                {formatRupiah(t.total)}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
