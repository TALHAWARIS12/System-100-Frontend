import React from 'react';

/**
 * Pill-shaped Status Badge supporting:
 * - "live"       : ● LIVE SCANNING (pulsing emerald dot + green-gold subtle glow)
 * - "live-gold"  : ● LIVE PLATFORM (gold border #D4AF37, gold text #FFD700, small gold dot)
 * - "sub-active" : ✓ Subscription activated successfully! (green-gold capsule, soft green/gold text)
 * - "success"    : ✓ Active / verified status
 * - "gold"       : metallic gold pill with subtle warm glow
 * - "danger"     : downward / alert indicator (#EF4444)
 * - "cobalt"     : royal cobalt brand pill
 */
const StatusBadge = ({
  variant = 'live',
  pulse = true,
  children,
  className = '',
}) => {
  const variantClasses = {
    live: 'badge badge-live',
    'live-gold': 'badge badge-live-gold',
    'sub-active': 'badge badge-sub-active',
    success: 'badge badge-success',
    gold: 'badge badge-gold',
    danger: 'badge badge-danger',
    cobalt: 'badge badge-cobalt',
  };

  return (
    <span className={`${variantClasses[variant] || variantClasses.gold} ${className}`}>
      {variant === 'live' && (
        <span className="relative flex h-2 w-2 flex-shrink-0">
          {pulse && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
          )}
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981] shadow-[0_0_8px_#10B981]" />
        </span>
      )}
      {variant === 'live-gold' && (
        <span className="relative flex h-2 w-2 flex-shrink-0">
          {pulse && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFD700] opacity-65" />
          )}
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FFD700] shadow-[0_0_8px_#FFD700]" />
        </span>
      )}
      {(variant === 'success' || variant === 'sub-active') && (
        <span className="text-[#10B981] font-extrabold leading-none" aria-hidden="true">
          ✓
        </span>
      )}
      {variant === 'danger' && (
        <span className="inline-block h-2 w-2 rounded-full bg-[#EF4444] shadow-[0_0_8px_#EF4444]" />
      )}
      <span>{children}</span>
    </span>
  );
};

export default StatusBadge;
