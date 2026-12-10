import React from 'react';
import { Icon } from '@iconify/react';
import { useSteamGo } from '../context/SteamGoContext';

export default function RoleSwitcherBar() {
  const { role, switchRole, logout } = useSteamGo();

  const items = [
    { id: 'pelanggan', label: 'Pelanggan (Mobile)', icon: 'solar:user-linear' },
    { id: 'kurir', label: 'Kurir (Mobile)', icon: 'solar:delivery-linear' },
    { id: 'admin', label: 'Pemilik / Admin (Web)', icon: 'solar:chart-2-linear' },
  ];

  return (
    <div className="sticky top-0 z-50 bg-[#FAF7F2]/85 backdrop-blur-xl border-b border-[#EBE3D5] px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="eyebrow text-[#7A602E]">DEMO SWITCHER (FR-00B)</span>
          <span className="hidden sm:inline text-xs text-[#6B645C]">• State Real-Time</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {items.map((item) => {
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchRole(item.id)}
                className={`min-h-[36px] px-3.5 rounded-full text-[11px] uppercase tracking-[0.12em] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C1A673] text-[#23201E] shadow-[0_4px_12px_rgba(193,166,115,0.3)]'
                    : 'bg-[#F0EAE1] text-[#4A4542] hover:bg-[#EBE3D5]'
                }`}
              >
                <Icon icon={item.icon} className="size-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={logout}
            className="min-h-[36px] px-3.5 rounded-full bg-[#8C4A4A]/10 border border-[#8C4A4A]/30 text-[#8C4A4A] text-[11px] uppercase tracking-[0.12em] font-bold flex items-center gap-1.5 hover:bg-[#8C4A4A]/15 transition-colors cursor-pointer"
          >
            <Icon icon="solar:logout-2-linear" className="size-3.5" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
