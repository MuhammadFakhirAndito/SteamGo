import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import {
  useSteamGo,
  STATUS_PESANAN,
  STATUS_LABELS,
  formatRupiah,
} from '../context/SteamGoContext';

export default function PelangganApp() {
  const {
    slots,
    orders,
    notifications,
    activeRate,
    kurir,
    createOrder,
    rescheduleOrder,
    processPayment,
    logout,
    switchRole,
  } = useSteamGo();

  const [tab, setTab] = useState('home'); // home | create | track | invoice | notifs | profile
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0]?.idPesanan || 'SG-041');

  // Create order 3-step state (NFR-01, DEF-003: separate slotJemput & slotAntar)
  const [step, setStep] = useState(1);
  const [slotId, setSlotId] = useState('SLOT-2');
  const [slotAntarId, setSlotAntarId] = useState('SLOT-4');
  const [alamatJemput, setAlamatJemput] = useState('Jl. Kaliurang KM 6,5 No. 18, Sleman');
  const [alamatAntar, setAlamatAntar] = useState('Jl. Kaliurang KM 6,5 No. 18, Sleman');
  const [catatan, setCatatan] = useState('Titip di pos satpam depan blok B');
  const [createFeedback, setCreateFeedback] = useState(null);

  // Reschedule state (FR-20 / BR-1.2)
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleSlotId, setRescheduleSlotId] = useState('SLOT-4');
  const [rescheduleFeedback, setRescheduleFeedback] = useState(null);

  // Payment state (UC-05 / FR-14..15)
  const [payMethod, setPayMethod] = useState('QRIS');
  const [payFeedback, setPayFeedback] = useState(null);

  const myOrders = orders;
  const activeOrder =
    myOrders.find((o) => o.idPesanan === selectedOrderId) || myOrders[0];
  const invoiceOrder =
    myOrders.find((o) => o.idPesanan === selectedOrderId && o.noInvoice) ||
    myOrders.find((o) => o.status === 'MENUNGGU_PEMBAYARAN') ||
    myOrders.find((o) => o.noInvoice);

  const openTrack = (id) => {
    setSelectedOrderId(id);
    setRescheduleFeedback(null);
    setShowReschedule(false);
    setTab('track');
  };

  const openInvoice = (id) => {
    setSelectedOrderId(id);
    setPayFeedback(null);
    setTab('invoice');
  };

  const handleConfirmOrder = (testOutsideHours = false) => {
    const res = createOrder({
      slotId,
      slotAntarId,
      testOutsideHours,
      alamatJemput,
      alamatAntar,
      catatan,
    });
    if (!res.ok) {
      setCreateFeedback({ type: 'error', text: res.message });
    } else {
      setCreateFeedback(null);
      setStep(1);
      openTrack(res.order.idPesanan);
    }
  };

  const handleRescheduleSubmit = () => {
    const res = rescheduleOrder(activeOrder.idPesanan, rescheduleSlotId, activeOrder.alamatJemput);
    setRescheduleFeedback({ type: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) setShowReschedule(false);
  };

  const handlePay = (simulateFail = false) => {
    if (!invoiceOrder) return;
    const res = processPayment(invoiceOrder.idPesanan, payMethod, simulateFail);
    setPayFeedback({ type: res.ok ? 'success' : 'error', text: res.message });
  };

  const statusIdx = activeOrder ? STATUS_PESANAN.indexOf(activeOrder.status) : 0;

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#E8E2D9] py-6 px-4 flex justify-center">
      <div className="relative w-full max-w-[420px] min-h-[820px] rounded-[44px] bg-[#FAF7F2] shadow-[0_24px_60px_rgba(35,32,30,0.16)] overflow-hidden flex flex-col">
        {/* Ambient golden glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-[#C1A673]/20 blur-3xl"
        />

        {/* Top App Bar */}
        <header className="relative z-20 bg-white/55 backdrop-blur-xl border-b border-white/60 px-6 pt-6 pb-4 flex items-center justify-between gap-3">
          {tab !== 'home' ? (
            <button
              type="button"
              onClick={() => setTab('home')}
              aria-label="Kembali ke Beranda"
              className="size-11 rounded-full bg-white/70 border border-white/80 shadow-[0_8px_16px_rgba(209,200,188,0.3)] flex items-center justify-center text-[#23201E] shrink-0 cursor-pointer"
            >
              <Icon icon="solar:alt-arrow-left-linear" className="size-5" aria-hidden="true" />
            </button>
          ) : null}

          <div className="flex-1 min-w-0">
            <p className="eyebrow text-[#6B645C] truncate">
              {tab === 'home' && 'SELAMAT SIANG • 14.30 WIB'}
              {tab === 'create' && 'SELF-SERVICE • MAKS 3 LANGKAH'}
              {tab === 'track' && `DETAIL PESANAN • #${activeOrder?.idPesanan}`}
              {tab === 'invoice' && `E-INVOICE • #${invoiceOrder?.noInvoice || 'BELUM TERBIT'}`}
              {tab === 'notifs' && 'NOTIFIKASI • FR-8, FR-13, FR-22'}
              {tab === 'profile' && 'AKUN & HAK AKSES • NFR-04'}
            </p>
            <h1 className="text-2xl tracking-wide text-[#23201E] truncate">
              {tab === 'home' && 'Halo, Nabila'}
              {tab === 'create' && 'Buat Pesanan Baru'}
              {tab === 'track' && 'Lacak & Jadwal'}
              {tab === 'invoice' && 'Tagihan Digital'}
              {tab === 'notifs' && 'Notifikasi Status'}
              {tab === 'profile' && 'Profil Pelanggan'}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setTab('notifs')}
            aria-label="Buka Notifikasi"
            className="relative size-11 rounded-full bg-white/70 border border-white/80 shadow-[0_8px_16px_rgba(209,200,188,0.3)] flex items-center justify-center text-[#23201E] shrink-0 cursor-pointer"
          >
            <Icon icon="solar:bell-linear" className="size-5" aria-hidden="true" />
            {notifications.some((n) => n.highlight) && (
              <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-[#C1A673]" />
            )}
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="relative z-10 flex-1 overflow-y-auto px-6 pt-5 pb-28 space-y-5">
          {/* ===== VIEW 1: BERANDA ===== */}
          {tab === 'home' && (
            <>
              {/* Hero Photo Card */}
              <div className="relative h-[248px] rounded-[40px] overflow-hidden shadow-[0_16px_40px_rgba(209,200,188,0.5)]">
                <img
                  src="/images/hero-steam-linen.jpg"
                  alt="Pakaian linen hasil setrika uap SteamGo"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#23201E]/75" />
                <div className="absolute bottom-4 inset-x-4 rounded-[28px] bg-white/25 backdrop-blur-md border border-white/35 p-4 text-white">
                  <p className="eyebrow text-[#FAF7F2]/90">SETRIKA UAP ANTAR-JEMPUT</p>
                  <h2 className="text-xl tracking-wide text-white mt-0.5">
                    Rapi Sempurna, Siap Pakai
                  </h2>
                  <p className="text-xs text-[#FAF7F2]/90 mt-1">
                    {formatRupiah(activeRate.tarifPerKg)}/kg • Operasional 10.00–19.00 WIB
                  </p>
                </div>
              </div>

              {/* Primary CTA */}
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setCreateFeedback(null);
                  setTab('create');
                }}
                className="w-full h-14 px-6 rounded-full btn-primary-gold text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <Icon icon="solar:add-circle-linear" className="size-5" aria-hidden="true" />
                Buat Pesanan Baru (3 Langkah)
              </button>

              {/* Stat Divider Row */}
              <div className="grid grid-cols-3 items-center py-3.5 border-y border-[#EBE3D5] text-center">
                <div>
                  <p className="eyebrow text-[#6B645C]">TARIF AKTIF</p>
                  <p className="text-sm font-medium text-[#23201E] mt-0.5">
                    {formatRupiah(activeRate.tarifPerKg)}/kg
                  </p>
                </div>
                <div className="border-x border-[#EBE3D5]">
                  <p className="eyebrow text-[#6B645C]">OPERASIONAL</p>
                  <p className="text-sm font-medium text-[#23201E] mt-0.5">10.00–19.00</p>
                </div>
                <div>
                  <p className="eyebrow text-[#6B645C]">ESTIMASI</p>
                  <p className="text-sm font-medium text-[#23201E] mt-0.5">&lt;= 5 Jam</p>
                </div>
              </div>

              {/* Active Order Card */}
              {activeOrder && (
                <div className="glass-card rounded-[36px] p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="eyebrow text-[#6B645C]">
                      PESANAN AKTIF • #{activeOrder.idPesanan}
                    </p>
                    <span className="px-2.5 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] uppercase tracking-[0.12em] font-bold">
                      {activeOrder.status}
                    </span>
                  </div>
                  <h3 className="text-xl text-[#23201E]">
                    {STATUS_LABELS[activeOrder.status]}
                  </h3>
                  <p className="text-xs text-[#6B645C]">
                    Slot {activeOrder.slotLabel} • Kurir {kurir.nama} • {activeOrder.kodeQR}
                  </p>
                  <div className="h-1.5 w-full rounded-full bg-[#F0EAE1] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C1A673] transition-all"
                      style={{
                        width: `${Math.max(12, ((statusIdx + 1) / STATUS_PESANAN.length) * 100)}%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-[#6B645C]">
                      Tahap {statusIdx + 1} dari {STATUS_PESANAN.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => openTrack(activeOrder.idPesanan)}
                      className="eyebrow text-[#7A602E] hover:underline cursor-pointer"
                    >
                      LACAK STATUS →
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Unpaid Invoice Banner if any */}
              {orders.some((o) => o.status === 'MENUNGGU_PEMBAYARAN') && (
                <button
                  type="button"
                  onClick={() => {
                    const unpaid = orders.find((o) => o.status === 'MENUNGGU_PEMBAYARAN');
                    if (unpaid) openInvoice(unpaid.idPesanan);
                  }}
                  className="w-full text-left rounded-[28px] bg-[#F0EAE1] p-4 flex items-center justify-between gap-3 hover:bg-[#EBE3D5] transition-colors cursor-pointer"
                >
                  <div>
                    <p className="eyebrow text-[#7A602E]">TAGIHAN MENUNGGU BAYAR</p>
                    <p className="text-sm font-medium text-[#23201E] mt-0.5">
                      Buka E-Invoice &amp; Bayar Non-Tunai
                    </p>
                  </div>
                  <Icon icon="solar:alt-arrow-right-linear" className="size-5 text-[#4A4542]" aria-hidden="true" />
                </button>
              )}
            </>
          )}

          {/* ===== VIEW 2: BUAT PESANAN (3 LANGKAH — UC-01, NFR-01) ===== */}
          {tab === 'create' && (
            <>
              {/* 3-Step Indicator */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { n: 1, label: '1. JADWAL' },
                  { n: 2, label: '2. ALAMAT' },
                  { n: 3, label: '3. KONFIRMASI' },
                ].map((s) => (
                  <button
                    key={s.n}
                    type="button"
                    onClick={() => setStep(s.n)}
                    className={`min-h-[36px] rounded-full text-[11px] uppercase tracking-[0.12em] font-bold transition-all cursor-pointer ${
                      step === s.n
                        ? 'bg-[#C1A673] text-[#23201E] shadow-[0_4px_12px_rgba(193,166,115,0.25)]'
                        : 'bg-[#F0EAE1] text-[#4A4542]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {createFeedback && (
                <div
                  role="alert"
                  className="rounded-3xl bg-[#8C4A4A]/10 border border-[#8C4A4A]/30 p-4 text-xs text-[#8C4A4A] leading-relaxed"
                >
                  {createFeedback.text}
                </div>
              )}

              {step === 1 && (
                <div className="glass-card rounded-[36px] p-5 space-y-4">
                  {/* DEF-003: Separate slotJemput & slotAntar */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="eyebrow text-[#6B645C]">SLOT PENJEMPUTAN (SLOTJEMPUT)</p>
                      <span className="eyebrow text-[#7A602E]">10–19 WIB</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {slots.slice(0, 2).map((s) => {
                        const full = s.terisi >= s.kuota;
                        const active = slotId === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              if (full) {
                                setCreateFeedback({
                                  type: 'error',
                                  text: `Alternative Flow: Slot ${s.label} sudah penuh (${s.terisi}/${s.kuota}). Silakan pilih slot lain.`,
                                });
                              } else {
                                setCreateFeedback(null);
                                setSlotId(s.id);
                              }
                            }}
                            className={`min-h-[42px] px-3 rounded-full text-[11px] uppercase tracking-[0.1em] font-bold transition-all cursor-pointer ${
                              full
                                ? 'bg-[#F2EFEA] text-[#6B645C] opacity-60'
                                : active
                                ? 'bg-[#C1A673] text-[#23201E] shadow-[0_4px_12px_rgba(193,166,115,0.3)]'
                                : 'bg-[#F0EAE1] text-[#4A4542] hover:bg-[#EBE3D5]'
                            }`}
                          >
                            {full ? `${s.label.replace(' WIB', '')} (PENUH)` : s.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5 border-t border-[#EBE3D5] pt-3.5">
                    <div className="flex items-center justify-between">
                      <p className="eyebrow text-[#6B645C]">SLOT PENGANTARAN (SLOTANTAR)</p>
                      <span className="eyebrow text-[#7A602E]">10–19 WIB</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {slots.slice(2, 4).map((s) => {
                        const full = s.terisi >= s.kuota;
                        const active = slotAntarId === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              if (full) {
                                setCreateFeedback({
                                  type: 'error',
                                  text: `Alternative Flow: Slot pengantaran ${s.label} sudah penuh (${s.terisi}/${s.kuota}). Silakan pilih slot lain.`,
                                });
                              } else {
                                setCreateFeedback(null);
                                setSlotAntarId(s.id);
                              }
                            }}
                            className={`min-h-[42px] px-3 rounded-full text-[11px] uppercase tracking-[0.1em] font-bold transition-all cursor-pointer ${
                              full
                                ? 'bg-[#F2EFEA] text-[#6B645C] opacity-60'
                                : active
                                ? 'bg-[#C1A673] text-[#23201E] shadow-[0_4px_12px_rgba(193,166,115,0.3)]'
                                : 'bg-[#F0EAE1] text-[#4A4542] hover:bg-[#EBE3D5]'
                            }`}
                          >
                            {full ? `${s.label.replace(' WIB', '')} (PENUH)` : s.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-xs text-[#6B645C] leading-relaxed">
                    Slot jemput &amp; antar dipisah (FR-2 / DEF-003). Pemesanan di luar 10.00–19.00 WIB otomatis ditolak (BR-1.1).
                  </p>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full h-14 rounded-full btn-primary-gold text-sm font-medium cursor-pointer"
                    >
                      Lanjut ke Alamat (Langkah 2/3)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConfirmOrder(true)}
                      className="w-full h-12 rounded-full bg-white border border-[#EBE3D5] text-[11px] uppercase tracking-[0.14em] font-bold text-[#8C4A4A] hover:bg-[#8C4A4A]/5 cursor-pointer"
                    >
                      Uji Pesan Pukul 19.30 WIB (TC-02 / BR-1.1)
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="glass-card rounded-[36px] p-5 space-y-4">
                  <p className="eyebrow text-[#6B645C]">ALAMAT ANTAR-JEMPUT</p>
                  <div className="divide-y divide-[#EBE3D5]">
                    <label className="flex items-center gap-3.5 py-3">
                      <span className="size-10 rounded-full bg-[#C1A673]/15 flex items-center justify-center text-[#7A602E] shrink-0">
                        <Icon icon="solar:map-point-linear" className="size-5" aria-hidden="true" />
                      </span>
                      <span className="flex-1">
                        <span className="block eyebrow text-[#6B645C]">ALAMAT JEMPUT</span>
                        <input
                          type="text"
                          value={alamatJemput}
                          onChange={(e) => setAlamatJemput(e.target.value)}
                          className="w-full bg-transparent text-sm font-medium text-[#23201E] focus:outline-none mt-0.5"
                        />
                      </span>
                    </label>
                    <label className="flex items-center gap-3.5 py-3">
                      <span className="size-10 rounded-full bg-[#C1A673]/15 flex items-center justify-center text-[#7A602E] shrink-0">
                        <Icon icon="solar:home-2-linear" className="size-5" aria-hidden="true" />
                      </span>
                      <span className="flex-1">
                        <span className="block eyebrow text-[#6B645C]">ALAMAT ANTAR</span>
                        <input
                          type="text"
                          value={alamatAntar}
                          onChange={(e) => setAlamatAntar(e.target.value)}
                          className="w-full bg-transparent text-sm font-medium text-[#23201E] focus:outline-none mt-0.5"
                        />
                      </span>
                    </label>
                    <label className="flex items-center gap-3.5 py-3">
                      <span className="size-10 rounded-full bg-[#C1A673]/15 flex items-center justify-center text-[#7A602E] shrink-0">
                        <Icon icon="solar:document-text-linear" className="size-5" aria-hidden="true" />
                      </span>
                      <span className="flex-1">
                        <span className="block eyebrow text-[#6B645C]">CATATAN KHUSUS</span>
                        <input
                          type="text"
                          value={catatan}
                          onChange={(e) => setCatatan(e.target.value)}
                          className="w-full bg-transparent text-sm text-[#23201E] focus:outline-none mt-0.5"
                        />
                      </span>
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="w-full h-14 rounded-full btn-primary-gold text-sm font-medium cursor-pointer"
                  >
                    Lanjut ke Konfirmasi (Langkah 3/3)
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="glass-card rounded-[36px] p-5 space-y-3">
                    <p className="eyebrow text-[#7A602E]">RINGKASAN PESANAN</p>
                    <div className="text-sm space-y-2">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#6B645C]">Slot Jemput</span>
                        <span className="font-medium text-[#23201E]">
                          {slots.find((s) => s.id === slotId)?.label}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#6B645C]">Slot Antar</span>
                        <span className="font-medium text-[#23201E]">
                          {slots.find((s) => s.id === slotAntarId)?.label}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#6B645C]">Alamat</span>
                        <span className="font-medium text-[#23201E] text-right max-w-[200px]">
                          {alamatJemput}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[24px] bg-[#F0EAE1] p-5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <p className="eyebrow text-[#6B645C]">TARIF FLAT (BR-2.1)</p>
                      <span className="text-base font-medium text-[#23201E]">
                        {formatRupiah(activeRate.tarifPerKg)} / kg
                      </span>
                    </div>
                    <p className="text-xs text-[#4A4542] leading-relaxed">
                      Seluruh jenis kain diproses standar tanpa surcharge. E-Invoice terbit otomatis setelah pakaian ditimbang (BR-3.1).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleConfirmOrder(false)}
                    className="w-full h-14 rounded-full btn-primary-gold text-sm font-medium cursor-pointer"
                  >
                    Konfirmasi &amp; Pesan Jemput
                  </button>
                </div>
              )}
            </>
          )}

          {/* ===== VIEW 3: LACAK & UBAH JADWAL (FR-20, BR-1.2) ===== */}
          {tab === 'track' && activeOrder && (
            <>
              {/* Order Selector Pills */}
              <div className="flex gap-2 overflow-x-auto pb-1">
                {myOrders.slice(0, 5).map((o) => (
                  <button
                    key={o.idPesanan}
                    type="button"
                    onClick={() => openTrack(o.idPesanan)}
                    className={`shrink-0 min-h-[36px] px-3.5 rounded-full text-[11px] uppercase tracking-[0.12em] font-bold cursor-pointer ${
                      o.idPesanan === activeOrder.idPesanan
                        ? 'bg-[#C1A673] text-[#23201E]'
                        : 'bg-[#F0EAE1] text-[#4A4542]'
                    }`}
                  >
                    #{o.idPesanan}
                  </button>
                ))}
              </div>

              {/* Status Timeline Card */}
              <div className="glass-card rounded-[36px] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] uppercase tracking-[0.12em] font-bold">
                    {activeOrder.status}
                  </span>
                  <span className="text-xs text-[#6B645C]">{activeOrder.waktuDibuat}</span>
                </div>
                <h2 className="text-xl text-[#23201E]">
                  {STATUS_LABELS[activeOrder.status]}
                </h2>

                <ol className="space-y-2.5 pt-1">
                  {STATUS_PESANAN.map((st, idx) => {
                    const done = idx < statusIdx;
                    const current = idx === statusIdx;
                    return (
                      <li key={st} className="flex items-center gap-3">
                        <span
                          className={`shrink-0 rounded-full ${
                            current
                              ? 'size-3.5 bg-[#C1A673] ring-4 ring-[#C1A673]/25'
                              : done
                              ? 'size-2.5 bg-[#7A602E]'
                              : 'size-2 bg-[#EBE3D5]'
                          }`}
                        />
                        <span
                          className={`text-xs ${
                            current
                              ? 'font-bold text-[#7A602E]'
                              : done
                              ? 'font-medium text-[#23201E]'
                              : 'text-[#6B645C]'
                          }`}
                        >
                          {st}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Courier & Reschedule Card (FR-20 / BR-1.2) */}
              <div className="glass-card rounded-[36px] p-5 space-y-3.5">
                <div className="flex items-center gap-3">
                  <div className="size-11 rounded-full bg-[#F0EAE1] border-2 border-[#C1A673]/30 flex items-center justify-center text-sm font-medium text-[#4A4542]">
                    DP
                  </div>
                  <div className="flex-1">
                    <p className="eyebrow text-[#6B645C]">
                      KURIR • {kurir.statusKurir}
                    </p>
                    <p className="text-base font-medium text-[#23201E]">{kurir.nama}</p>
                  </div>
                </div>

                <div className="border-t border-[#EBE3D5] pt-3 flex items-center justify-between text-xs">
                  <span className="eyebrow text-[#6B645C]">JADWAL</span>
                  <span className="font-medium text-[#23201E]">{activeOrder.slotLabel}</span>
                </div>

                {rescheduleFeedback && (
                  <div
                    role="alert"
                    className={`rounded-2xl p-3 text-xs leading-relaxed ${
                      rescheduleFeedback.type === 'error'
                        ? 'bg-[#8C4A4A]/10 text-[#8C4A4A] border border-[#8C4A4A]/30'
                        : 'bg-[#C1A673]/15 text-[#7A602E]'
                    }`}
                  >
                    {rescheduleFeedback.text}
                  </div>
                )}

                {showReschedule ? (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      {slots
                        .filter((s) => s.terisi < s.kuota)
                        .map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setRescheduleSlotId(s.id)}
                            className={`min-h-[38px] rounded-full text-[11px] font-bold cursor-pointer ${
                              rescheduleSlotId === s.id
                                ? 'bg-[#C1A673] text-[#23201E]'
                                : 'bg-[#F0EAE1] text-[#4A4542]'
                            }`}
                          >
                            {s.label}
                          </button>
                        ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={handleRescheduleSubmit}
                        className="flex-1 h-11 rounded-full btn-primary-gold text-xs font-medium cursor-pointer"
                      >
                        Simpan Jadwal Baru
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowReschedule(false)}
                        className="h-11 px-4 rounded-full bg-white border border-[#EBE3D5] text-xs font-medium cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (kurir.statusKurir === 'DALAM_PERJALANAN') {
                        setRescheduleFeedback({
                          type: 'error',
                          text: 'TC-02 / BR-1.2: Ubah jadwal dikunci karena kurir berstatus DALAM_PERJALANAN.',
                        });
                      } else {
                        setShowReschedule(true);
                      }
                    }}
                    className={`w-full h-12 rounded-full border text-[11px] uppercase tracking-[0.16em] font-bold cursor-pointer ${
                      kurir.statusKurir === 'DALAM_PERJALANAN'
                        ? 'bg-[#F2EFEA] border-[#EBE3D5] text-[#6B645C]'
                        : 'bg-white border-[#EBE3D5] text-[#23201E] hover:bg-[#F0EAE1]'
                    }`}
                  >
                    {kurir.statusKurir === 'DALAM_PERJALANAN'
                      ? 'UBAH JADWAL (TERKUNCI • BR-1.2)'
                      : 'UBAH JADWAL / ALAMAT (FR-20)'}
                  </button>
                )}

                <p className="text-xs text-[#6B645C]">
                  Ubah jadwal otomatis terkunci jika status kurir DALAM_PERJALANAN (BR-1.2).
                </p>
              </div>

              {/* DEF-004: Disabled during BARU..DIPROSES, enabled from MENUNGGU_PEMBAYARAN */}
              <div className="space-y-1.5">
                {!activeOrder.noInvoice && (
                  <p className="text-[11px] text-[#6B645C] text-center">
                    DEF-004: Aktif otomatis saat status MENUNGGU_PEMBAYARAN.
                  </p>
                )}
                <button
                  type="button"
                  disabled={!activeOrder.noInvoice}
                  onClick={() => activeOrder.noInvoice && openInvoice(activeOrder.idPesanan)}
                  className={`w-full h-14 rounded-full text-sm font-medium transition-all ${
                    activeOrder.noInvoice
                      ? 'btn-primary-gold cursor-pointer'
                      : 'bg-[#F2EFEA] border border-[#EBE3D5] text-[#6B645C] opacity-80 cursor-not-allowed'
                  }`}
                >
                  {activeOrder.noInvoice
                    ? `Buka E-Invoice #${activeOrder.noInvoice} →`
                    : 'Buka E-Invoice (Terkunci • Belum Terbit)'}
                </button>
              </div>
            </>
          )}

          {/* ===== VIEW 4: E-INVOICE & PEMBAYARAN (UC-05, FR-14..15) ===== */}
          {tab === 'invoice' && (
            <>
              {!invoiceOrder ? (
                <div className="glass-card rounded-[36px] p-6 text-center space-y-2">
                  <p className="eyebrow text-[#6B645C]">BELUM ADA TAGIHAN</p>
                  <p className="text-sm text-[#4A4542]">
                    E-Invoice akan terbit otomatis setelah Admin menimbang pakaian (UC-04).
                  </p>
                </div>
              ) : invoiceOrder.statusBayar === 'LUNAS' ? (
                <div className="space-y-4">
                  <div className="h-40 rounded-[36px] overflow-hidden shadow-[0_12px_30px_rgba(209,200,188,0.4)]">
                    <img
                      src="/images/folded-linen-stack.jpg"
                      alt="Tumpukan pakaian rapi hasil setrika uap"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="glass-card rounded-[36px] p-6 text-center space-y-3">
                    <div className="mx-auto size-14 rounded-full bg-[#C1A673] flex items-center justify-center text-[#23201E] shadow-[0_8px_20px_rgba(193,166,115,0.35)]">
                      <Icon icon="solar:check-read-linear" className="size-7" aria-hidden="true" />
                    </div>
                    <p className="eyebrow text-[#7A602E]">TERVALIDASI PAYMENT GATEWAY</p>
                    <h2 className="text-2xl text-[#23201E]">Pakaian Siap Diantar</h2>
                    <div className="flex items-center justify-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] font-bold">
                        LUNAS
                      </span>
                      <span className="text-xs text-[#6B645C]">→</span>
                      <span className="px-3 py-1 rounded-full bg-[#C1A673] text-[#23201E] text-[11px] font-bold">
                        {invoiceOrder.status}
                      </span>
                    </div>
                    <div className="rounded-2xl bg-[#F0EAE1] p-4 text-xs space-y-1.5 text-left">
                      <div className="flex justify-between">
                        <span className="text-[#6B645C]">No. Invoice</span>
                        <span className="font-medium text-[#23201E]">#{invoiceOrder.noInvoice}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6B645C]">Metode &amp; Total</span>
                        <span className="font-medium text-[#23201E]">
                          {invoiceOrder.metodeBayar} • {formatRupiah(invoiceOrder.totalHarga)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6B645C]">Rute Pengantaran</span>
                        <span className="font-medium text-[#7A602E]">Aktif di Kurir (FR-16)</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openTrack(invoiceOrder.idPesanan)}
                    className="w-full h-14 rounded-full btn-primary-gold text-sm font-medium cursor-pointer"
                  >
                    Pantau Pengantaran Kurir
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="glass-card rounded-[36px] p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="eyebrow text-[#6B645C]">TOTAL TAGIHAN</p>
                      <span className="px-2.5 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] font-bold">
                        MENUNGGU_PEMBAYARAN
                      </span>
                    </div>
                    <p className="font-[Raleway] text-3xl text-[#23201E]">
                      {formatRupiah(invoiceOrder.totalHarga)}
                    </p>
                    <p className="text-xs text-[#6B645C]">
                      Pesanan #{invoiceOrder.idPesanan} • #{invoiceOrder.noInvoice}
                    </p>
                    <div className="border-t border-[#EBE3D5] pt-3 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#6B645C]">Berat Bersih</span>
                        <span className="font-medium">{invoiceOrder.beratKg} kg</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6B645C]">Tarif Dasar (BR-3.1)</span>
                        <span className="font-medium">
                          {formatRupiah(invoiceOrder.tarifPerKg)} / kg
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6B645C]">Surcharge Kain (BR-2.1)</span>
                        <span className="font-medium text-[#7A602E]">Rp 0 (Standar)</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment Methods */}
                  <div className="space-y-2.5">
                    <p className="eyebrow text-[#6B645C]">METODE PAYMENT GATEWAY (PASS-THROUGH)</p>
                    {[
                      { id: 'QRIS', title: 'QRIS Instan', meta: 'Verifikasi otomatis • Tanpa saldo internal' },
                      { id: 'TRANSFER_BANK', title: 'Transfer Bank (VA)', meta: 'BCA, Mandiri, BNI, BRI' },
                      { id: 'E_WALLET', title: 'e-Wallet Digital', meta: 'GoPay, OVO, DANA, ShopeePay' },
                    ].map((m) => {
                      const active = payMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPayMethod(m.id)}
                          className={`w-full text-left rounded-[28px] p-4 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                            active
                              ? 'bg-white/85 border-[1.5px] border-[#C1A673] shadow-[0_8px_24px_rgba(209,200,188,0.35)]'
                              : 'bg-white/55 border border-white/70'
                          }`}
                        >
                          <div>
                            <p className="font-[Raleway] text-base font-medium text-[#23201E]">
                              {m.title}
                            </p>
                            <p className="text-xs text-[#6B645C]">{m.meta}</p>
                          </div>
                          <span
                            className={`size-5 rounded-full border-2 flex items-center justify-center ${
                              active ? 'border-[#C1A673]' : 'border-[#EBE3D5]'
                            }`}
                          >
                            {active && <span className="size-2.5 rounded-full bg-[#C1A673]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {payFeedback && (
                    <div
                      role="alert"
                      className={`rounded-2xl p-3.5 text-xs leading-relaxed ${
                        payFeedback.type === 'error'
                          ? 'bg-[#8C4A4A]/10 text-[#8C4A4A] border border-[#8C4A4A]/30'
                          : 'bg-[#C1A673]/15 text-[#7A602E]'
                      }`}
                    >
                      {payFeedback.text}
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => handlePay(false)}
                      className="w-full h-14 rounded-full btn-primary-gold text-sm font-medium cursor-pointer"
                    >
                      Bayar Sekarang — {formatRupiah(invoiceOrder.totalHarga)}
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePay(true)}
                      className="w-full h-12 rounded-full bg-white border border-[#EBE3D5] text-[11px] uppercase tracking-[0.14em] font-bold text-[#8C4A4A] hover:bg-[#8C4A4A]/5 cursor-pointer"
                    >
                      Simulasikan Gagal Bayar (BR-4.1)
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ===== VIEW 5: NOTIFIKASI (FR-8, FR-13, FR-22) ===== */}
          {tab === 'notifs' && (
            <div className="space-y-3">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    if (n.orderId) {
                      const ord = orders.find((o) => o.idPesanan === n.orderId);
                      if (ord?.status === 'MENUNGGU_PEMBAYARAN') {
                        openInvoice(ord.idPesanan);
                      } else if (ord) {
                        openTrack(ord.idPesanan);
                      }
                    }
                  }}
                  className={`w-full text-left rounded-[28px] p-4 space-y-1.5 transition-all cursor-pointer ${
                    n.highlight
                      ? 'bg-white/80 border border-[#C1A673]/50 shadow-[0_8px_24px_rgba(209,200,188,0.35)]'
                      : 'bg-white/60 border border-white/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="eyebrow text-[#7A602E]">{n.tag}</span>
                    <span className="text-xs text-[#6B645C]">{n.time}</span>
                  </div>
                  <p className="font-[Raleway] text-base font-medium text-[#23201E]">
                    {n.title}
                  </p>
                  <p className="text-xs text-[#4A4542] leading-relaxed">{n.body}</p>
                </button>
              ))}
            </div>
          )}

          {/* ===== VIEW 6: PROFIL & LOGOUT (FR-00, NFR-04) ===== */}
          {tab === 'profile' && (
            <div className="space-y-4">
              <div className="glass-card rounded-[36px] p-5 space-y-4">
                <div className="flex items-center gap-3.5">
                  <div className="size-14 rounded-full bg-[#F0EAE1] border-2 border-[#C1A673]/30 flex items-center justify-center font-[Raleway] text-lg font-medium text-[#4A4542]">
                    NP
                  </div>
                  <div>
                    <h2 className="text-xl text-[#23201E]">Nabila Putri</h2>
                    <p className="text-xs text-[#6B645C]">0812-9876-5432 • CLS-01 Pelanggan</p>
                  </div>
                </div>
                <div className="border-t border-[#EBE3D5] pt-3">
                  <p className="eyebrow text-[#6B645C]">ALAMAT UTAMA ANTAR-JEMPUT</p>
                  <p className="text-sm text-[#23201E] mt-1">
                    Jl. Kaliurang KM 6,5 No. 18, Sleman, DI Yogyakarta
                  </p>
                </div>
              </div>

              <div className="rounded-[28px] bg-[#F0EAE1] p-5 space-y-1.5">
                <p className="eyebrow text-[#6B645C]">BATASAN AKSES PERAN (NFR-04)</p>
                <p className="text-xs text-[#4A4542] leading-relaxed">
                  Role Pelanggan hanya dapat membuat pesanan, melacak status, dan membayar E-Invoice. Laporan keuangan &amp; tarif dasar hanya dapat diakses oleh Pemilik/Admin.
                </p>
              </div>

              <button
                type="button"
                onClick={() => switchRole('kurir')}
                className="w-full h-12 rounded-full bg-white border border-[#EBE3D5] text-[11px] uppercase tracking-[0.16em] font-bold text-[#23201E] hover:bg-[#F0EAE1] cursor-pointer"
              >
                Pindah ke Kurir (Demo Switcher FR-00B)
              </button>

              <button
                type="button"
                onClick={logout}
                className="w-full h-12 rounded-full bg-[#8C4A4A]/10 border border-[#8C4A4A]/30 text-[11px] uppercase tracking-[0.16em] font-bold text-[#8C4A4A] hover:bg-[#8C4A4A]/15 cursor-pointer"
              >
                Keluar Sesi (Logout • FR-00)
              </button>
            </div>
          )}
        </main>

        {/* Floating Pill Tab Bar */}
        <nav
          aria-label="Navigasi Pelanggan"
          className="absolute bottom-5 inset-x-5 z-30 glass-chrome rounded-full h-16 px-2 flex items-center justify-between"
        >
          {[
            { id: 'home', label: 'Beranda', icon: 'solar:home-2-linear', activeIcon: 'solar:home-2-bold' },
            { id: 'create', label: 'Pesan', icon: 'solar:add-square-linear', activeIcon: 'solar:add-square-bold' },
            { id: 'track', label: 'Pesanan', icon: 'solar:clipboard-list-linear', activeIcon: 'solar:clipboard-list-bold' },
            { id: 'profile', label: 'Profil', icon: 'solar:user-linear', activeIcon: 'solar:user-bold' },
          ].map((item) => {
            const active = tab === item.id || (item.id === 'track' && tab === 'invoice');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className="flex-1 h-full flex flex-col items-center justify-center relative cursor-pointer"
              >
                <Icon
                  icon={active ? item.activeIcon : item.icon}
                  className={`size-6 transition-colors ${
                    active ? 'text-[#7A602E]' : 'text-[#6B645C]'
                  }`}
                  aria-hidden="true"
                />
                {active && (
                  <span className="absolute bottom-2 size-1.5 rounded-full bg-[#C1A673]" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
