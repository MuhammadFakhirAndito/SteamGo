import React from 'react';
import { useSteamGo } from './context/SteamGoContext';
import LoginPortal from './components/LoginPortal';
import RoleSwitcherBar from './components/RoleSwitcherBar';
import PelangganApp from './components/PelangganApp';
import KurirApp from './components/KurirApp';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const { role } = useSteamGo();

  if (!role) {
    return <LoginPortal />;
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <RoleSwitcherBar />
      {role === 'pelanggan' && <PelangganApp />}
      {role === 'kurir' && <KurirApp />}
      {role === 'admin' && <AdminDashboard />}
    </div>
  );
}
