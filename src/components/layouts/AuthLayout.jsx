import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import BrandLogo from '../BrandLogo';
import StatusBadge from '../StatusBadge';

const AuthLayout = () => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Ambient Royal Cobalt & Gold Radial Glows */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[10%] w-[520px] h-[520px] rounded-full bg-[#1B3D8A]/30 blur-[130px]" />
        <div className="absolute bottom-[-12%] right-[8%] w-[460px] h-[460px] rounded-full bg-[#D4AF37]/[0.08] blur-[120px]" />
      </div>

      <div className="max-w-md w-full relative z-10 slide-in">
        <div className="text-center mb-8 flex flex-col items-center">
          <BrandLogo
            size="lg"
            stacked
            showSubtitle
            subtitle="Institutional Trading Signals & Scanner"
          />
          <div className="mt-4">
            <StatusBadge variant="live-gold">LIVE PLATFORM</StatusBadge>
          </div>
        </div>
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
