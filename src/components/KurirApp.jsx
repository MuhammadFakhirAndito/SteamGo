import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { useSteamGo, formatRupiah } from '../context/SteamGoContext';

export default function KurirApp() {
  const {
    orders,
    kurir,
    toggleCourierStatus,
    verifyQRPickup,
    completeDelivery,
    logout,
  } = useSteamGo();

  const [tab, setTab] = useState('route'); // route | scan | deliver | history
  const [filter, setFilter] = useState('ALL'); // ALL | JEMPUT | ANTAR
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [qrInput, setQrInput] = useState('');
  const [feedback, setFeedback] = useState(null);

  const pickupOrders = orders
    .filter((o) => o.status === 'MENUNGGU_PENJEMPUTAN')
    .sort((a, b) => a.jarakKm - b.jarakKm);
  const deliveryOrders = orders
    .filter((o) => o.status === 'SIAP_DIANTAR')
    .sort((a, b) => a.jarakKm - b.jarakKm);
  const heldUnpaidOrders = orders.filter((o) => o.status === 'MENUNGGU_PEMBAYARAN');
  const completedOrders = orders.filter((o) => o.status === 'SELESAI');

  const routeOrders = [
    ...pickupOrders.map((o) => ({ ...o, taskType: 'JEMPUT' })),
    ...deliveryOrders.map((o) => ({ ...o, taskType: 'ANTAR' })),
  ].filter((o) => filter === 'ALL' || o.taskType === filter);

  const scanTarget =
    pickupOrders.find((o) => o.idPesanan === activeOrderId) || pickupOrders[0];
  const deliverTarget =
    deliveryOrders.find((o) => o.idPesanan === activeOrderId) || deliveryOrders[0];
  const isQrValid =
    !!scanTarget &&
    ['', undefined].indexOf(qrInput?.trim()) === -1 &&
    (qrInput.trim().toUpperCase() === scanTarget.kodeQR ||
      qrInput.trim().toUpperCase() === scanTarget.idPesanan);
  const isQrErrorState = !!scanTarget && qrInput.trim().length > 0 && !isQrValid;

  const openScan = (order) => {
    setActiveOrderId(order?.idPesanan || null);
    setQrInput(order?.kodeQR || '');
    setFeedback(null);
    setTab('scan');
  };

  const openDeliver = (order) => {
    setActiveOrderId(order?.idPesanan || null);
    setFeedback(null);
    setTab('deliver');
  };

  const handleVerifyQR = (customCode) => {
    if (!scanTarget) return;
    const codeToCheck = customCode !== undefined ? customCode : qrInput;
    const res = verifyQRPickup(scanTarget.idPesanan, codeToCheck);
    setFeedback({ type: res.ok ? 'success' : 'error', text: res.message });
    if (res.ok) {
      setTimeout(() => setTab('route'), 900);
    }
  };

  const handleCompleteDelivery = () => {
    if (!deliverTarget) return;
    const res = completeDelivery(deliverTarget.idPesanan);
    setFeedback({ type: 'success', text: res.message });
    setTimeout(() => setTab('route'), 900);
  };

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#E8E2D9] py-6 px-4 flex justify-center">
      <div className="relative w-full max-w-[420px] min-h-[820px] rounded-[44px] bg-[#FAF7F2] shadow-[0_24px_60px_rgba(35,32,30,0.16)] overflow-hidden flex flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-[#C1A673]/20 blur-3xl"
        />

        {/* Top App Bar */}
        <header className="relative z-20 bg-white/55 backdrop-blur-xl border-b border-white/60 px-6 pt-6 pb-4 flex items-center justify-between gap-2">
          {tab !== 'route' && (
            <button
              type="button"
              onClick={() => setTab('route')}
              aria-label="Kembali ke Rute"
              className="size-11 rounded-full bg-white/70 border border-white/80 shadow-[0_8px_16px_rgba(209,200,188,0.3)] flex items-center justify-center text-[#23201E] shrink-0 cursor-pointer"
            >
              <Icon icon="solar:alt-arrow-left-linear" className="size-5" aria-hidden="true" />
            </button>
          )}

          <div className="flex-1 min-w-0">
            <p className="eyebrow text-[#6B645C] truncate">
              KURIR • {kurir.nama.toUpperCase()}
            </p>
            <h1 className="text-2xl tracking-wide text-[#23201E] truncate">
              {tab === 'route' && 'Rute Hari Ini'}
              {tab === 'scan' && 'Pindai QR Tas'}
              {tab === 'deliver' && 'Konfirmasi Antar'}
              {tab === 'history' && 'Riwayat & Profil'}
            </h1>
          </div>

          {/* Live Status Kurir Toggle (BR-1.2) */}
          <button
            type="button"
            onClick={toggleCourierStatus}
            title="Klik untuk mengubah status kurir (memengaruhi kunci Ubah Jadwal BR-1.2)"
            className={`min-h-[34px] px-3 rounded-full text-[11px] uppercase tracking-[0.1em] font-bold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
              kurir.statusKurir === 'DALAM_PERJALANAN'
                ? 'bg-[#C1A673] text-[#23201E] shadow-[0_4px_12px_rgba(193,166,115,0.35)]'
                : 'bg-[#F0EAE1] text-[#4A4542]'
            }`}
          >
            <span
              className={`size-2 rounded-full ${
                kurir.statusKurir === 'DALAM_PERJALANAN' ? 'bg-[#23201E]' : 'bg-[#7A602E]'
              }`}
            />
            <span>{kurir.statusKurir === 'DALAM_PERJALANAN' ? 'PERJALANAN' : 'TERSEDIA'}</span>
          </button>
        </header>

        <main className="relative z-10 flex-1 overflow-y-auto px-6 pt-5 pb-28 space-y-4">
          {/* ===== VIEW 1: RUTE TEROPTIMASI (UC-02, FR-5, FR-6, FR-16) ===== */}
          {tab === 'route' && (
            <>
              <div className="flex gap-2">
                {[
                  { id: 'ALL', label: `SEMUA (${pickupOrders.length + deliveryOrders.length})` },
                  { id: 'JEMPUT', label: `JEMPUT (${pickupOrders.length})` },
                  { id: 'ANTAR', label: `ANTAR (${deliveryOrders.length})` },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setFilter(c.id)}
                    className={`min-h-[36px] px-3.5 rounded-full text-[11px] uppercase tracking-[0.12em] font-bold cursor-pointer ${
                      filter === c.id
                        ? 'bg-[#C1A673] text-[#23201E] shadow-[0_4px_12px_rgba(193,166,115,0.3)]'
                        : 'bg-[#F0EAE1] text-[#4A4542]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {/* Editorial Warm Sand Route Map Card */}
              <div className="glass-card rounded-[36px] p-4 space-y-3">
                <div className="relative h-32 rounded-[24px] bg-[#F0EAE1] overflow-hidden">
                  <svg viewBox="0 0 320 128" className="w-full h-full" aria-hidden="true">
                    <path
                      d="M-10 78 Q 95 28, 175 68 T 330 42"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.7"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M44 92 C 102 92, 122 44, 174 54 C 224 62, 248 30, 286 34"
                      fill="none"
                      stroke="#C1A673"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    {[
                      { x: 44, y: 92, n: '1', fill: '#C1A673', text: '#23201E' },
                      { x: 174, y: 54, n: '2', fill: '#C1A673', text: '#23201E' },
                      { x: 286, y: 34, n: '3', fill: '#FFFFFF', text: '#23201E' },
                    ].map((pin) => (
                      <g key={pin.n}>
                        <circle cx={pin.x} cy={pin.y} r="12" fill={pin.fill} stroke="#FFFFFF" strokeWidth="2.5" />
                        <text
                          x={pin.x}
                          y={pin.y + 4}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="700"
                          fill={pin.text}
                        >
                          {pin.n}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
                <div className="px-1">
                  <p className="eyebrow text-[#6B645C]">RUTE TEROPTIMASI (FR-6)</p>
                  <p className="text-sm font-medium text-[#23201E] mt-0.5">
                    {routeOrders.length} Tugas Aktif • Urut Lokasi Terdekat
                  </p>
                </div>
              </div>

              {/* Task Rows */}
              <div className="space-y-2.5">
                {routeOrders.length === 0 ? (
                  <div className="glass-card rounded-[28px] p-5 text-center text-xs text-[#6B645C]">
                    Tidak ada tugas pada filter ini.
                  </div>
                ) : (
                  routeOrders.map((o, idx) => (
                    <button
                      key={o.idPesanan}
                      type="button"
                      onClick={() => (o.taskType === 'JEMPUT' ? openScan(o) : openDeliver(o))}
                      className="w-full text-left glass-card rounded-[28px] p-4 flex items-center gap-3 hover:border-[#C1A673] transition-colors cursor-pointer"
                    >
                      <span
                        className={`size-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          o.taskType === 'JEMPUT'
                            ? 'bg-[#C1A673] text-[#23201E]'
                            : 'bg-[#C1A673]/20 text-[#7A602E]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-[Raleway] text-base font-medium text-[#23201E] truncate">
                          {o.pelanggan} • #{o.idPesanan}
                        </p>
                        <p className="text-xs text-[#6B645C] truncate">
                          {o.jarakKm} km • {o.taskType} • {o.taskType === 'ANTAR' ? 'LUNAS' : o.slotLabel}
                        </p>
                      </div>
                      <span className="eyebrow text-[#7A602E] shrink-0">
                        {o.taskType === 'JEMPUT' ? 'SCAN QR →' : 'ANTAR →'}
                      </span>
                    </button>
                  ))
                )}
              </div>

              {/* BR-4.1 / TC-05 Gate Notice */}
              {heldUnpaidOrders.length > 0 && (
                <div className="rounded-[24px] bg-[#F0EAE1] p-4 text-xs text-[#4A4542] leading-relaxed">
                  <p className="eyebrow text-[#8C4A4A] mb-1">
                    GATE PEMBAYARAN • TC-05 / BR-4.1
                  </p>
                  {heldUnpaidOrders.length} pesanan (
                  {heldUnpaidOrders.map((o) => `#${o.idPesanan}`).join(', ')}) belum{' '}
                  <strong>LUNAS</strong> sehingga tertahan otomatis dan tidak ditampilkan di rute
                  pengantaran (<code>cekSiapDiantar()</code>).
                </div>
              )}
            </>
          )}

          {/* ===== VIEW 2: SCAN QR TAS PAKAIAN (UC-02, FR-7, BR-1.3, TC-03) ===== */}
          {tab === 'scan' && (
            <>
              {!scanTarget ? (
                <div className="glass-card rounded-[36px] p-6 text-center text-sm text-[#4A4542]">
                  Semua pesanan penjemputan sudah diverifikasi.
                </div>
              ) : (
                <>
                  {/* Camera Viewfinder with Editorial Linen Bag Photo */}
                  <div className="relative h-64 rounded-[36px] overflow-hidden shadow-[0_16px_40px_rgba(209,200,188,0.5)]">
                    <img
                      src="/images/linen-bag-qr.jpg"
                      alt="Tas pakaian kanvas pelanggan dengan label QR"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#23201E]/20 to-[#23201E]/65 flex flex-col items-center justify-center p-4">
                      <div
                        className={`size-36 rounded-[28px] border-2 relative flex items-center justify-center transition-colors ${
                          isQrErrorState ? 'border-[#8C4A4A]' : 'border-[#C1A673]'
                        }`}
                      >
                        <div
                          className={`w-28 h-0.5 ${
                            isQrErrorState
                              ? 'bg-[#8C4A4A] shadow-[0_0_12px_#8C4A4A]'
                              : 'bg-[#C1A673] shadow-[0_0_12px_#C1A673]'
                          }`}
                        />
                      </div>
                      <span
                        className={`mt-3 px-4 py-1.5 rounded-full backdrop-blur-md border text-white text-[11px] uppercase tracking-[0.14em] font-bold ${
                          isQrErrorState
                            ? 'bg-[#8C4A4A]/90 border-[#8C4A4A]'
                            : 'bg-[#23201E]/75 border-white/30'
                        }`}
                      >
                        {isQrErrorState
                          ? `QR TIDAK COCOK: ${qrInput.trim().toUpperCase()}`
                          : `TARGET QR: ${scanTarget.kodeQR}`}
                      </span>
                    </div>
                  </div>

                  {/* Verification Card (DEF-001: dual visual state Valid vs Error) */}
                  <div
                    className={`glass-card rounded-[36px] p-5 space-y-3.5 ${
                      isQrErrorState ? 'border-[#8C4A4A]/60' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="eyebrow text-[#6B645C]">VERIFIKASI TAS (TC-04)</p>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          isQrErrorState
                            ? 'bg-[#8C4A4A]/15 text-[#8C4A4A]'
                            : isQrValid
                            ? 'bg-[#C1A673]/15 text-[#7A602E]'
                            : 'bg-[#F0EAE1] text-[#6B645C]'
                        }`}
                      >
                        {isQrErrorState ? 'QR / ID TIDAK VALID' : isQrValid ? 'QR VALID' : 'BR-1.3'}
                      </span>
                    </div>
                    <h2 className="text-xl text-[#23201E]">
                      #{scanTarget.idPesanan} • {scanTarget.pelanggan}
                    </h2>
                    <p className="text-xs text-[#6B645C]">{scanTarget.alamatJemput}</p>

                    <label className="block border-t border-[#EBE3D5] pt-3">
                      <span className="eyebrow text-[#6B645C]">
                        INPUT KODE QR / ID PESANAN (FR-7)
                      </span>
                      <input
                        type="text"
                        value={qrInput}
                        onChange={(e) => {
                          setQrInput(e.target.value);
                          setFeedback(null);
                        }}
                        placeholder={scanTarget.kodeQR}
                        className={`w-full mt-1 rounded-2xl bg-[#FAF7F2] border px-4 py-3 text-sm font-medium focus:outline-none ${
                          isQrErrorState
                            ? 'border-[#8C4A4A] text-[#8C4A4A]'
                            : 'border-[#EBE3D5] text-[#23201E] focus:border-[#C1A673]'
                        }`}
                      />
                    </label>

                    {(feedback || isQrErrorState) && (
                      <div
                        role="alert"
                        className={`rounded-2xl p-3 text-xs leading-relaxed ${
                          isQrErrorState || feedback?.type === 'error'
                            ? 'bg-[#8C4A4A]/10 text-[#8C4A4A] border border-[#8C4A4A]/30'
                            : 'bg-[#C1A673]/15 text-[#7A602E]'
                        }`}
                      >
                        {feedback?.text ||
                          `DEF-001 / BR-1.3: Kode "${qrInput.trim()}" tidak cocok dengan #${scanTarget.idPesanan}. Tombol konfirmasi dinonaktifkan & status tetap MENUNGGU_PENJEMPUTAN.`}
                      </div>
                    )}

                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        disabled={!isQrValid}
                        onClick={() => handleVerifyQR()}
                        className={`w-full h-14 rounded-full text-sm font-medium transition-all ${
                          isQrValid
                            ? 'btn-primary-gold cursor-pointer'
                            : 'bg-[#F2EFEA] border border-[#EBE3D5] text-[#6B645C] opacity-80 cursor-not-allowed'
                        }`}
                      >
                        {isQrValid
                          ? 'Konfirmasi Dijemput (DIJEMPUT)'
                          : 'Konfirmasi Dijemput (Dinonaktifkan • DEF-001)'}
                      </button>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setQrInput('QR-SALAH-999');
                            handleVerifyQR('QR-SALAH-999');
                          }}
                          className="h-11 rounded-full bg-white border border-[#EBE3D5] text-[11px] uppercase tracking-[0.12em] font-bold text-[#8C4A4A] cursor-pointer"
                        >
                          Uji QR Salah (DEF-001)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setQrInput(scanTarget.kodeQR);
                            setFeedback(null);
                          }}
                          className="h-11 rounded-full bg-[#F0EAE1] text-[11px] uppercase tracking-[0.12em] font-bold text-[#4A4542] cursor-pointer"
                        >
                          Isi QR Valid
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* ===== VIEW 3: KONFIRMASI PENGANTARAN (UC-05, FR-17, EV-07) ===== */}
          {tab === 'deliver' && (
            <>
              {!deliverTarget ? (
                <div className="glass-card rounded-[36px] p-6 text-center text-sm text-[#4A4542]">
                  Belum ada pesanan berstatus SIAP_DIANTAR. Pesanan muncul setelah LUNAS (BR-4.1).
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="glass-card rounded-[36px] p-5 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#C1A673] text-[#23201E] text-[11px] font-bold">
                        SIAP_DIANTAR
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] font-bold">
                        LUNAS • {formatRupiah(deliverTarget.totalHarga)}
                      </span>
                    </div>
                    <h2 className="text-2xl text-[#23201E]">{deliverTarget.pelanggan}</h2>
                    <p className="text-xs text-[#4A4542]">
                      {deliverTarget.alamatAntar} • {deliverTarget.noHp}
                    </p>
                    <div className="grid grid-cols-3 text-center py-3 border-y border-[#EBE3D5]">
                      <div>
                        <p className="eyebrow text-[#6B645C]">BERAT</p>
                        <p className="text-sm font-medium mt-0.5">{deliverTarget.beratKg} kg</p>
                      </div>
                      <div className="border-x border-[#EBE3D5]">
                        <p className="eyebrow text-[#6B645C]">KODE TAS</p>
                        <p className="text-sm font-medium mt-0.5">{deliverTarget.kodeQR}</p>
                      </div>
                      <div>
                        <p className="eyebrow text-[#6B645C]">JARAK</p>
                        <p className="text-sm font-medium mt-0.5">{deliverTarget.jarakKm} km</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[28px] bg-[#F0EAE1] p-5 space-y-2 text-xs text-[#23201E]">
                    <p className="eyebrow text-[#6B645C]">VERIFIKASI SERAH TERIMA (FR-17)</p>
                    <p>• Pembayaran {formatRupiah(deliverTarget.totalHarga)} tervalidasi LUNAS (BR-4.1)</p>
                    <p>• Tas pakaian {deliverTarget.kodeQR} tersegel rapi &amp; lengkap</p>
                    <p>• Transaksi non-tunai (tanpa penagihan COD)</p>
                  </div>

                  {feedback && (
                    <div className="rounded-2xl bg-[#C1A673]/15 p-3 text-xs text-[#7A602E]">
                      {feedback.text}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleCompleteDelivery}
                    className="w-full h-14 rounded-full btn-primary-gold text-sm font-medium cursor-pointer"
                  >
                    Selesaikan Pengantaran (SELESAI)
                  </button>
                </div>
              )}
            </>
          )}

          {/* ===== VIEW 4: RIWAYAT & PROFIL KURIR (CLS-04, FR-00) ===== */}
          {tab === 'history' && (
            <div className="space-y-4">
              <div className="glass-card rounded-[36px] p-5 space-y-3">
                <div className="flex items-center gap-3.5">
                  <div className="size-12 rounded-full bg-[#F0EAE1] border-2 border-[#C1A673]/30 flex items-center justify-center font-[Raleway] font-medium text-[#4A4542]">
                    DP
                  </div>
                  <div>
                    <h2 className="text-xl text-[#23201E]">{kurir.nama}</h2>
                    <p className="text-xs text-[#6B645C]">
                      {kurir.noHp} • {kurir.statusKurir}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#4A4542] border-t border-[#EBE3D5] pt-3">
                  KPI Trip Kurir: Target &gt;= 3 pesanan/trip • Tidak memiliki akses tarif/laporan (NFR-04).
                </p>
              </div>

              <div className="glass-card rounded-[36px] p-5 space-y-3">
                <p className="eyebrow text-[#6B645C]">RIWAYAT SELESAI ({completedOrders.length})</p>
                {completedOrders.map((o) => (
                  <div
                    key={o.idPesanan}
                    className="rounded-2xl bg-[#FAF7F2] p-3.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-[Raleway] text-base font-medium text-[#23201E]">
                        #{o.idPesanan} • {o.pelanggan}
                      </p>
                      <p className="text-xs text-[#6B645C]">
                        {o.kodeQR} • {formatRupiah(o.totalHarga)}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] font-bold">
                      SELESAI
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={logout}
                className="w-full h-12 rounded-full bg-[#8C4A4A]/10 border border-[#8C4A4A]/30 text-[11px] uppercase tracking-[0.16em] font-bold text-[#8C4A4A] cursor-pointer"
              >
                Keluar Sesi Kurir (Logout • FR-00)
              </button>
            </div>
          )}
        </main>

        {/* Floating Pill Tab Bar Kurir */}
        <nav
          aria-label="Navigasi Kurir"
          className="absolute bottom-5 inset-x-5 z-30 glass-chrome rounded-full h-16 px-2 flex items-center justify-between"
        >
          {[
            { id: 'route', label: 'Rute', icon: 'solar:map-linear', activeIcon: 'solar:map-bold' },
            { id: 'scan', label: 'Scan QR', icon: 'solar:qr-code-linear', activeIcon: 'solar:qr-code-bold' },
            { id: 'deliver', label: 'Antar', icon: 'solar:box-linear', activeIcon: 'solar:box-bold' },
            { id: 'history', label: 'Riwayat', icon: 'solar:user-linear', activeIcon: 'solar:user-bold' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFeedback(null);
                  setTab(item.id);
                }}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className="flex-1 h-full flex flex-col items-center justify-center relative cursor-pointer"
              >
                <Icon
                  icon={active ? item.activeIcon : item.icon}
                  className={`size-6 ${active ? 'text-[#7A602E]' : 'text-[#6B645C]'}`}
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
