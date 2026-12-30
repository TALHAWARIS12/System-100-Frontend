import React, { useId } from 'react';

/**
 * GOLD CIRCLE CAPITAL — Signature Brand Logo
 * Intricate interlocking circular orbital golden emblem paired with
 * uppercase polished metallic gold wordmark.
 */
const BrandLogo = ({
  size = 'md',
  stacked = false,
  showSubtitle = false,
  subtitle = 'Institutional Signals & Scanner',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradMain = `gcc-gold-main-${uid}`;
  const gradBright = `gcc-gold-bright-${uid}`;
  const glowFilter = `gcc-gold-glow-${uid}`;

  const sizes = {
    sm: { icon: 32, title: 'text-sm tracking-[0.14em]', sub: 'text-[10px]' },
    md: { icon: 38, title: 'text-[15px] tracking-[0.15em]', sub: 'text-[10px]' },
    lg: { icon: 58, title: 'text-2xl tracking-[0.18em]', sub: 'text-xs' },
  };
  const cfg = sizes[size] || sizes.md;

  return (
    <div
      className={`inline-flex ${
        stacked ? 'flex-col items-center text-center gap-3' : 'items-center gap-2.5'
      } select-none ${className}`}
    >
      {/* Intricate Golden Interlocking Circular Orbital Emblem */}
      <div
        className="relative flex-shrink-0 flex items-center justify-center"
        style={{ width: cfg.icon, height: cfg.icon }}
      >
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(212, 175, 55, 0.28) 0%, rgba(27, 61, 138, 0.16) 55%, transparent 75%)',
          }}
        />
        <svg
          width={cfg.icon}
          height={cfg.icon}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="relative z-10 overflow-visible"
        >
          <defs>
            <linearGradient id={gradMain} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF2B2" />
              <stop offset="28%" stopColor="#FFD700" />
              <stop offset="62%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#A37E1E" />
            </linearGradient>
            <linearGradient id={gradBright} x1="58" y1="8" x2="8" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFD700" />
              <stop offset="50%" stopColor="#E5B83B" />
              <stop offset="100%" stopColor="#A37E1E" />
            </linearGradient>
            <filter id={glowFilter} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="1.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer precision halo ring */}
          <circle
            cx="32"
            cy="32"
            r="28.5"
            stroke={`url(#${gradMain})`}
            strokeWidth="1.5"
            opacity="0.92"
            filter={`url(#${glowFilter})`}
          />
          {/* Inner delicate compass-tick ring */}
          <circle
            cx="32"
            cy="32"
            r="24.5"
            stroke={`url(#${gradBright})`}
            strokeWidth="0.9"
            strokeDasharray="2.5 3.5"
            opacity="0.65"
          />

          {/* Interlocking orbital rings */}
          <ellipse
            cx="32"
            cy="32"
            rx="22"
            ry="10.2"
            transform="rotate(-35 32 32)"
            stroke={`url(#${gradMain})`}
            strokeWidth="1.75"
            filter={`url(#${glowFilter})`}
          />
          <ellipse
            cx="32"
            cy="32"
            rx="22"
            ry="10.2"
            transform="rotate(35 32 32)"
            stroke={`url(#${gradBright})`}
            strokeWidth="1.75"
          />
          <ellipse
            cx="32"
            cy="32"
            rx="10.2"
            ry="22"
            stroke={`url(#${gradMain})`}
            strokeWidth="1.35"
            opacity="0.88"
          />
          {/* Central interlocked circle */}
          <circle
            cx="32"
            cy="32"
            r="11.5"
            stroke={`url(#${gradBright})`}
            strokeWidth="1.5"
            opacity="0.95"
          />

          {/* Cardinal orbital accent nodes */}
          <circle cx="32" cy="3.5" r="1.8" fill="#FFD700" />
          <circle cx="32" cy="60.5" r="1.5" fill="#D4AF37" />
          <circle cx="56.5" cy="18" r="1.4" fill="#FFD700" />
          <circle cx="7.5" cy="46" r="1.4" fill="#E5B83B" />

          {/* Core metallic medallion */}
          <circle cx="32" cy="32" r="4.4" fill={`url(#${gradMain})`} filter={`url(#${glowFilter})`} />
          <circle cx="30.8" cy="30.8" r="1.3" fill="#FFFBE6" opacity="0.85" />
        </svg>
      </div>

      {/* Wordmark */}
      <div className="min-w-0 leading-tight">
        <span
          className={`block font-extrabold uppercase text-gold-metallic leading-tight ${cfg.title}`}
        >
          GOLD CIRCLE CAPITAL
        </span>
        {showSubtitle && (
          <span
            className={`block font-semibold uppercase tracking-[0.2em] text-[#94A3B8] mt-1 ${cfg.sub}`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
