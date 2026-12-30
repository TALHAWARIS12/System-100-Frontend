import React from 'react';
import { useNavigate } from 'react-router-dom';

const UpsellModal = ({ isOpen, onClose, featureName = 'Unlimited Access' }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="gcc-modal-backdrop" onClick={onClose}>
      <div
        className="relative w-full max-w-lg gold-card p-8 space-y-6 text-white shadow-[0_20px_50px_rgba(9,17,36,0.85),0_0_24px_rgba(212,175,55,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 text-[#94A3B8] hover:text-[#FFD700] p-2 rounded-lg hover:bg-[#D4AF37]/10 transition-colors"
        >
          ✕
        </button>

        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-gradient-to-br from-[#FFD700] via-[#D4AF37] to-[#A37E1E] rounded-full flex items-center justify-center mx-auto text-3xl text-[#091124] shadow-[0_0_28px_rgba(212,175,55,0.4)]">
            ⚡
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            Unlock <span className="text-gold-metallic">UNLIMITED</span> Tier
          </h2>
          <p className="text-[#94A3B8] text-sm">
            {featureName} is reserved for Unlimited Tier subscribers. Upgrade now to gain full access to all flagship trading engines.
          </p>
        </div>

        <div className="gcc-well p-5 space-y-3 text-sm">
          {[
            'Dedicated Gold Scanner Engine (XAU/USD)',
            'Multi-Asset Hub (Forex, BTC, ETH, SOL, XRP, Indices)',
            '15-Minute, 1-Hour & 4-Hour Timeframe Analysis',
            'Educator Multi-TP Trade Plans (TP1, TP2, TP3)',
            'Real-time WebSocket Data & 75%+ Confidence Filter',
          ].map((item) => (
            <div key={item} className="flex items-center space-x-3 text-[#E2E8F0]">
              <span className="text-[#FFD700] font-extrabold">✓</span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => {
              onClose();
              navigate('/subscription');
            }}
            className="flex-1 btn btn-gold py-3.5"
          >
            Go Unlimited Now →
          </button>
          <button
            onClick={onClose}
            className="btn btn-secondary py-3.5 px-5"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpsellModal;
