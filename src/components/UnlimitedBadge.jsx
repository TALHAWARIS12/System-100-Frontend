import React from 'react';
import useAuthStore from '../store/authStore';

const UnlimitedBadge = ({ onClick }) => {
  const { isUnlimitedTier } = useAuthStore();
  const isUnlimited = isUnlimitedTier();

  if (isUnlimited) {
    return (
      <div className="badge badge-gold">
        <span className="animate-pulse text-[#FFD700]">⚡</span>
        <span>Unlimited Tier</span>
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className="badge badge-gold hover:border-[#FFD700] hover:bg-[#D4AF37]/25 transition-all cursor-pointer"
    >
      <span>⚡ Upgrade to Unlimited</span>
    </button>
  );
};

export default UnlimitedBadge;
