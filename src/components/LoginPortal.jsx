import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { useSteamGo } from '../context/SteamGoContext';

const ROLE_PRESETS = {
  pelanggan: {
    label: 'Pelanggan',
    identity: '0812-9876-5432',
    desc: 'Buat pesanan 3 langkah, lacak status, bayar E-Invoice',
    icon: 'solar:user-linear',
  },
  kurir: {
    label: 'Kurir',
    identity: '0813-2244-5566',
    desc: 'Rute jemput/antar teroptimasi & scan QR tas',
    icon: 'solar:delivery-linear',
  },
  admin: {
    label: 'Pemilik / Admin',
    identity: 'admin@steamgo.id',
    desc: 'Antrean setrika, timbang E-Invoice, tarif & tutup buku',
    icon: 'solar:chart-2-linear',
  },
};

export default function LoginPortal() {
  const { login, switchRole } = useSteamGo();
  const [selectedRole, setSelectedRole] = useState('pelanggan');
  const [identity, setIdentity] = useState(ROLE_PRESETS.pelanggan.identity);
  const [password, setPassword] = useState('steamgo123');
  const [error, setError] = useState('');

  const handleSelectRole = (nextRole) => {
    setSelectedRole(nextRole);
    setIdentity(ROLE_PRESETS[nextRole].identity);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = login(identity, password, selectedRole);
    if (!res.ok) {
      setError(res.message);
    } else {
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] relative overflow-hidden flex items-center justify-center p-6">
      {/* Ambient golden glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[#C1A673]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-[#C1A673]/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Editorial Hero Photo Card */}
        <div className="hidden lg:block lg:col-span-5">
          <div className="relative h-[580px] rounded-[40px] overflow-hidden shadow-[0_16px_40px_rgba(209,200,188,0.5)]">
            <img
              src="/images/hero-steam-linen.jpg"
              alt="Pakaian linen hasil setrika uap SteamGo"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#23201E]/75" />
            <div className="absolute bottom-5 inset-x-5 rounded-[28px] bg-white/25 backdrop-blur-md border border-white/35 p-5 text-white">
              <p className="eyebrow text-[#FAF7F2]/90 mb-1">
                SETRIKA UAP ANTAR-JEMPUT
              </p>
              <h2 className="text-2xl tracking-wide text-white">
                Rapi Sempurna, Siap Pakai
              </h2>
              <p className="text-xs text-[#FAF7F2]/90 mt-1.5 leading-relaxed">
                Rp 5.000/kg tanpa biaya tambahan jenis kain • Operasional 10.00–19.00 WIB • Pembayaran non-tunai.
              </p>
            </div>
          </div>
        </div>

        {/* Right Login Form & Demo Role Switcher */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <p className="eyebrow text-[#7A602E] mb-2">
              STEAMGO • SISTEM INFORMASI JASA SETRIKA UAP (V1.1)
            </p>
            <h1 className="text-3xl sm:text-4xl tracking-wide text-[#23201E]">
              Selamat Datang
            </h1>
            <p className="text-sm text-[#6B645C] mt-2 leading-relaxed">
              Masuk sesuai peran Anda untuk mengakses fitur berbasis hak akses (FR-00 &amp; NFR-04).
            </p>
          </div>

          <form onSubmit={handleSubmit} className="glass-card rounded-[36px] p-6 sm:p-7 space-y-5">
            {/* Role Selector Chips */}
            <div>
              <p className="eyebrow text-[#6B645C] mb-2.5">PILIH PERAN AKUN</p>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(ROLE_PRESETS).map(([key, cfg]) => {
                  const active = selectedRole === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSelectRole(key)}
                      className={`min-h-[44px] px-3 rounded-full text-[11px] uppercase tracking-[0.14em] font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#C1A673] text-[#23201E] shadow-[0_4px_12px_rgba(193,166,115,0.3)]'
                          : 'bg-[#F0EAE1] text-[#4A4542] hover:bg-[#EBE3D5]'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Borderless Nested Inputs per Design.md */}
            <div className="divide-y divide-[#EBE3D5]">
              <label className="flex items-center gap-4 py-3 cursor-text">
                <span className="size-10 rounded-full bg-[#C1A673]/15 flex items-center justify-center text-[#7A602E] shrink-0">
                  <Icon icon="solar:user-linear" className="size-5" aria-hidden="true" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block eyebrow text-[#6B645C]">NO. HP / EMAIL</span>
                  <input
                    type="text"
                    value={identity}
                    onChange={(e) => {
                      setIdentity(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="0812-xxxx-xxxx atau email"
                    className="w-full bg-transparent border-none p-0 text-sm font-medium text-[#23201E] placeholder:text-[#6B645C]/60 focus:outline-none focus:ring-0 mt-0.5"
                  />
                </span>
              </label>

              <label className="flex items-center gap-4 py-3 cursor-text">
                <span className="size-10 rounded-full bg-[#C1A673]/15 flex items-center justify-center text-[#7A602E] shrink-0">
                  <Icon icon="solar:lock-password-linear" className="size-5" aria-hidden="true" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block eyebrow text-[#6B645C]">KATA SANDI</span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Masukkan kata sandi"
                    className="w-full bg-transparent border-none p-0 text-sm font-medium text-[#23201E] placeholder:text-[#6B645C]/60 focus:outline-none focus:ring-0 mt-0.5"
                  />
                </span>
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl bg-[#8C4A4A]/10 border border-[#8C4A4A]/30 px-4 py-3 text-xs text-[#8C4A4A] flex items-start gap-2.5"
              >
                <Icon icon="solar:danger-circle-linear" className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 h-14 px-7 rounded-full btn-primary-gold text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <Icon icon="solar:login-2-linear" className="size-5" aria-hidden="true" />
                Masuk sebagai {ROLE_PRESETS[selectedRole].label}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIdentity('');
                  setPassword('');
                  setError(login('', '', selectedRole).message);
                }}
                className="h-14 px-5 rounded-full bg-white border border-[#EBE3D5] text-[11px] uppercase tracking-[0.16em] font-bold text-[#4A4542] hover:bg-[#F0EAE1] transition-colors cursor-pointer"
              >
                Uji Error FR-00
              </button>
            </div>
          </form>

          {/* Demo Role Switcher (FR-00B) */}
          <div className="rounded-[32px] bg-[#F0EAE1] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow text-[#6B645C]">
                DEMO ROLE SWITCHER (FR-00B • EAS TUGAS 2/3)
              </p>
              <span className="px-2.5 py-1 rounded-full bg-[#C1A673]/15 text-[#7A602E] text-[11px] uppercase tracking-[0.14em] font-bold">
                1-KLIK
              </span>
            </div>
            <p className="text-xs text-[#4A4542] leading-relaxed">
              Pindah peran cepat tanpa memutus sesi demonstrasi — data pesanan, status kurir, dan E-Invoice tersinkronisasi secara real-time.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {Object.entries(ROLE_PRESETS).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => switchRole(key)}
                  className="min-h-[48px] px-4 py-2.5 rounded-full bg-white border border-[#EBE3D5] hover:border-[#C1A673] text-left flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Icon icon={cfg.icon} className="size-4 text-[#7A602E] shrink-0" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#23201E] truncate">
                    {cfg.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-[#6B645C] text-center">
            Dilindungi enkripsi HTTPS/SSL (NFR-03) • Antarmuka Bahasa Indonesia &amp; Zona Waktu WIB (NFR-08)
          </p>
        </div>
      </div>
    </div>
  );
}
