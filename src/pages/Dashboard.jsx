import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import api from '../utils/api';
import GoldSparkline from '../components/GoldSparkline';
import MarketWatchlistRow from '../components/MarketWatchlistRow';
import StatusBadge from '../components/StatusBadge';
import {
  ChartBarIcon,
  SignalIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  CalculatorIcon,
  ArrowUpRightIcon
} from '@heroicons/react/24/outline';

/** Gold wave / frequency graphic for ACTIVE SIGNALS card */
const GoldFrequencyWave = () => (
  <svg
    viewBox="0 0 112 52"
    className="w-[104px] h-[48px] overflow-visible flex-shrink-0"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="gccWaveStroke" x1="0" y1="0" x2="112" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A37E1E" stopOpacity="0.6" />
        <stop offset="50%" stopColor="#FFD700" />
        <stop offset="100%" stopColor="#D4AF37" />
      </linearGradient>
      <linearGradient id="gccWaveFill" x1="0" y1="0" x2="0" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
      </linearGradient>
      <filter id="gccWaveGlow" x="-15%" y="-25%" width="130%" height="150%">
        <feGaussianBlur stdDeviation="2" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    {/* Subtle secondary harmonic wave */}
    <path
      d="M2 34 C14 34, 18 18, 28 18 C38 18, 42 38, 54 38 C66 38, 70 14, 82 14 C94 14, 98 30, 110 24"
      stroke="#D4AF37"
      strokeOpacity="0.32"
      strokeWidth="1.2"
      strokeDasharray="3 3"
    />
    {/* Primary glowing gold area + wave */}
    <path
      d="M2 36 C12 36, 16 24, 24 24 C32 24, 36 39, 44 34 C52 29, 58 10, 66 12 C74 14, 78 33, 86 28 C94 23, 100 11, 110 14 L110 50 L2 50 Z"
      fill="url(#gccWaveFill)"
    />
    <path
      d="M2 36 C12 36, 16 24, 24 24 C32 24, 36 39, 44 34 C52 29, 58 10, 66 12 C74 14, 78 33, 86 28 C94 23, 100 11, 110 14"
      stroke="url(#gccWaveStroke)"
      strokeWidth="2.3"
      strokeLinecap="round"
      filter="url(#gccWaveGlow)"
    />
    <circle cx="110" cy="14" r="3" fill="#FFD700" filter="url(#gccWaveGlow)" />
  </svg>
);

/** Glowing gold radar / signal icon for ACTIVE TRADES card */
const GoldRadarSignalIcon = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-14 h-14 flex-shrink-0 overflow-visible"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="gccRadarBg" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFD700" stopOpacity="0.28" />
        <stop offset="65%" stopColor="#D4AF37" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="gccRadarStroke" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFD700" />
        <stop offset="60%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#A37E1E" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="30" fill="url(#gccRadarBg)" />
    <circle cx="32" cy="32" r="24" stroke="url(#gccRadarStroke)" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.55" />
    <path d="M16 20 A20 20 0 0 0 16 44" stroke="url(#gccRadarStroke)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M48 20 A20 20 0 0 1 48 44" stroke="url(#gccRadarStroke)" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M22 24.5 A12 12 0 0 0 22 39.5" stroke="#FFD700" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M42 24.5 A12 12 0 0 1 42 39.5" stroke="#FFD700" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="32" cy="32" r="4.5" fill="#FFD700" />
    <circle cx="32" cy="32" r="8.5" stroke="#FFD700" strokeOpacity="0.35" strokeWidth="1.2" />
  </svg>
);

/** Gold circular progress arc + gold award medal for WIN RATE card */
const GoldWinRateRing = ({ percent = 100 }) => {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  const r = 26;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-16 h-16 flex-shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90 overflow-visible" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="gccWinArc" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF2B2" />
            <stop offset="40%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#D4AF37" />
          </linearGradient>
          <filter id="gccArcGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="32" cy="32" r={r} stroke="rgba(212, 175, 55, 0.18)" strokeWidth="4" />
        <circle
          cx="32"
          cy="32"
          r={r}
          stroke="url(#gccWinArc)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          filter="url(#gccArcGlow)"
        />
      </svg>
      {/* Centered Gold Award Medal */}
      <svg
        viewBox="0 0 24 24"
        className="w-7 h-7 absolute text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.5)]"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="9.5" r="5.5" stroke="currentColor" strokeWidth="1.8" fill="rgba(212,175,55,0.18)" />
        <path
          d="M12 6.8L12.8 8.4L14.6 8.7L13.3 9.9L13.6 11.7L12 10.8L10.4 11.7L10.7 9.9L9.4 8.7L11.2 8.4L12 6.8Z"
          fill="currentColor"
        />
        <path d="M9.2 14.3L7.5 21L12 18.8L16.5 21L14.8 14.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** Gold network / user-group icon for TOTAL TRADES card */
const GoldNetworkUsersIcon = () => (
  <svg
    viewBox="0 0 64 64"
    className="w-14 h-14 flex-shrink-0 overflow-visible"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="gccNetBg" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="gccNetStroke" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFD700" />
        <stop offset="65%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#A37E1E" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="28" fill="url(#gccNetBg)" />
    {/* Network orbit lines */}
    <path d="M18 42 L32 24 L46 42 M20 26 L44 26" stroke="#D4AF37" strokeOpacity="0.38" strokeWidth="1.2" strokeDasharray="2 3" />
    {/* Center user */}
    <circle cx="32" cy="23" r="5.5" stroke="url(#gccNetStroke)" strokeWidth="2" fill="rgba(212,175,55,0.16)" />
    <path d="M22.5 41.5 C22.5 35.8 26.8 32.5 32 32.5 C37.2 32.5 41.5 35.8 41.5 41.5" stroke="url(#gccNetStroke)" strokeWidth="2.1" strokeLinecap="round" />
    {/* Side network nodes */}
    <circle cx="16.5" cy="29" r="3.2" stroke="#E5B83B" strokeWidth="1.6" />
    <path d="M11.5 41 C11.5 37.5 13.7 35.5 16.8 35.5" stroke="#E5B83B" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="47.5" cy="29" r="3.2" stroke="#E5B83B" strokeWidth="1.6" />
    <path d="M52.5 41 C52.5 37.5 50.3 35.5 47.2 35.5" stroke="#E5B83B" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const Dashboard = () => {
  const { user, hasActiveSubscription, fetchUser } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [scannerRes, tradesRes] = await Promise.all([
        api.get('/scanner/stats').catch(() => ({ data: { stats: {} } })),
        api.get('/trades/stats').catch(() => ({ data: { stats: {} } }))
      ]);

      setStats({
        scanner: scannerRes.data.stats || {},
        trades: tradesRes.data.stats || {}
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasAccess = user?.role === 'admin' || user?.role === 'educator' || hasActiveSubscription();
  const formatNum = (val) => Number(val || 0).toLocaleString('en-US');
  const winRateVal = Number(stats?.trades?.winRate ?? 0);

  return (
    <div className="space-y-6 slide-in">
      {/* Subscription Required Banner (non-subscribed clients only) */}
      {!hasAccess && user?.role === 'client' && (
        <div className="gold-card p-6 border-[#D4AF37]/45">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex-shrink-0">
                <ExclamationTriangleIcon className="w-6 h-6 text-[#FFD700]" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-white mb-1">
                  Gold Circle Membership Required
                </h2>
                <p className="text-sm text-[#94A3B8]">
                  Activate your subscription to unlock live multi-asset scanner results, educator trade signals, and risk calculators.
                </p>
              </div>
            </div>
            <Link to="/subscription" className="btn btn-gold px-6 py-3 flex-shrink-0">
              Activate Membership
            </Link>
          </div>
        </div>
      )}

      {/* Loading Skeleton (prevents layout shift while stats load) */}
      {hasAccess && loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="stat-card animate-pulse h-[162px]">
              <div className="h-3 w-24 bg-[#D4AF37]/20 rounded mb-4" />
              <div className="h-10 w-28 bg-[#1B3D8A]/45 rounded mb-5" />
              <div className="h-5 w-28 bg-[#091124]/60 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* UPPER ROW: 4 High-End Metric Cards */}
      {hasAccess && !loading && stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {/* Card 1: ACTIVE SIGNALS */}
          <div className="stat-card slide-in group flex flex-col justify-between min-h-[162px]">
            <div className="flex items-start justify-between gap-2 relative z-10">
              <div className="min-w-0">
                <p className="metric-label mb-2">Active Signals</p>
                <p className="text-4xl font-extrabold text-gold-metallic metric-value leading-none">
                  {formatNum(stats.scanner.totalSignals)}
                </p>
              </div>
              <GoldFrequencyWave />
            </div>
            <div className="pt-4 relative z-10 flex items-center justify-between">
              <StatusBadge variant="live-gold" className="!px-2.5 !py-1 !text-[10px]">
                LIVE SCANNING
              </StatusBadge>
              <span className="text-[11px] font-semibold text-[#94A3B8]">Real-Time</span>
            </div>
          </div>

          {/* Card 2: ACTIVE TRADES */}
          <div className="stat-card slide-in group flex flex-col justify-between min-h-[162px]" style={{ animationDelay: '0.06s' }}>
            <div className="flex items-start justify-between gap-2 relative z-10">
              <div className="min-w-0">
                <p className="metric-label mb-2">Active Trades</p>
                <p className="text-4xl font-extrabold text-gold-metallic metric-value leading-none">
                  {formatNum(stats.trades.activeTrades)}
                </p>
              </div>
              <GoldRadarSignalIcon />
            </div>
            <div className="pt-4 relative z-10 flex items-center justify-between">
              <span className="badge badge-gold !px-2.5 !py-1 !text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] shadow-[0_0_6px_#FFD700]" />
                IN POSITION
              </span>
              <span className="text-[11px] font-semibold text-[#94A3B8]">Open Exposure</span>
            </div>
          </div>

          {/* Card 3: WIN RATE */}
          <div className="stat-card slide-in group flex flex-col justify-between min-h-[162px]" style={{ animationDelay: '0.12s' }}>
            <div className="flex items-start justify-between gap-2 relative z-10">
              <div className="min-w-0">
                <p className="metric-label mb-2">Win Rate</p>
                <p className="text-4xl font-extrabold text-gold-metallic metric-value leading-none">
                  {winRateVal.toFixed(2)}%
                </p>
              </div>
              <GoldWinRateRing percent={winRateVal} />
            </div>
            <div className="pt-4 relative z-10 flex items-center justify-between">
              <span className="badge badge-gold !px-2.5 !py-1 !text-[10px]">
                <span className="text-[#FFD700]" aria-hidden="true">★</span>
                PERFORMANCE
              </span>
              <span className="text-[11px] font-semibold text-[#94A3B8]">Accuracy</span>
            </div>
          </div>

          {/* Card 4: TOTAL TRADES */}
          <div className="stat-card slide-in group flex flex-col justify-between min-h-[162px]" style={{ animationDelay: '0.18s' }}>
            <div className="flex items-start justify-between gap-2 relative z-10">
              <div className="min-w-0">
                <p className="metric-label mb-2">Total Trades</p>
                <p className="text-4xl font-extrabold text-gold-metallic metric-value leading-none">
                  {formatNum(stats.trades.totalTrades)}
                </p>
              </div>
              <GoldNetworkUsersIcon />
            </div>
            <div className="pt-4 relative z-10 flex items-center justify-between">
              <span className="badge badge-gold !px-2.5 !py-1 !text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] shadow-[0_0_6px_#FFD700]" />
                ALL TIME
              </span>
              <span className="text-[11px] font-semibold text-[#94A3B8]">Executed</span>
            </div>
          </div>
        </div>
      )}

      {/* MIDDLE ROW: QUICK ACTIONS (Exact 4-Card Grid) */}
      {hasAccess && (
        <section aria-label="Quick Actions" className="card p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]" />
              <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-[#E5B83B]">
                Quick Actions
              </h2>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#94A3B8] hidden sm:inline">
              Gold Circle Desk
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* 1. Market Data */}
            <Link
              to="/market-data"
              className="group relative p-5 rounded-[12px] bg-[#091124]/65 border border-[rgba(212,175,55,0.22)] hover:border-[#D4AF37] hover:bg-[#1B3D8A]/25 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(27,61,138,0.38),0_0_16px_rgba(212,175,55,0.18)] transition-all flex flex-col justify-between min-h-[156px]"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/35 flex items-center justify-center shadow-[0_0_14px_rgba(212,175,55,0.16)] group-hover:border-[#FFD700] transition-colors">
                  <GlobeAltIcon className="w-6 h-6 text-[#FFD700]" />
                </div>
                <ArrowUpRightIcon className="w-4 h-4 text-[#94A3B8] group-hover:text-[#FFD700] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-extrabold text-base text-white group-hover:text-[#FFD700] transition-colors">
                    Market Data
                  </h3>
                  <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                    Forex calendar &amp; currency strength
                  </p>
                </div>
                <GoldSparkline
                  data={[28, 34, 31, 42, 46, 44, 58, 66]}
                  width={68}
                  height={26}
                  showEndDot={false}
                  className="flex-shrink-0"
                />
              </div>
            </Link>

            {/* 2. View Scanner */}
            <Link
              to="/scanner"
              className="group relative p-5 rounded-[12px] bg-[#091124]/65 border border-[rgba(212,175,55,0.22)] hover:border-[#D4AF37] hover:bg-[#1B3D8A]/25 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(27,61,138,0.38),0_0_16px_rgba(212,175,55,0.18)] transition-all flex flex-col justify-between min-h-[156px]"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/35 flex items-center justify-center shadow-[0_0_14px_rgba(212,175,55,0.16)] group-hover:border-[#FFD700] transition-colors">
                  <ChartBarIcon className="w-6 h-6 text-[#FFD700]" />
                </div>
                <ArrowUpRightIcon className="w-4 h-4 text-[#94A3B8] group-hover:text-[#FFD700] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white group-hover:text-[#FFD700] transition-colors">
                  View Scanner
                </h3>
                <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                  Check latest market signals
                </p>
              </div>
            </Link>

            {/* 3. Trade Signals */}
            <Link
              to="/trades"
              className="group relative p-5 rounded-[12px] bg-[#091124]/65 border border-[rgba(212,175,55,0.22)] hover:border-[#D4AF37] hover:bg-[#1B3D8A]/25 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(27,61,138,0.38),0_0_16px_rgba(212,175,55,0.18)] transition-all flex flex-col justify-between min-h-[156px]"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/35 flex items-center justify-center shadow-[0_0_14px_rgba(212,175,55,0.16)] group-hover:border-[#FFD700] transition-colors">
                  <SignalIcon className="w-6 h-6 text-[#FFD700]" />
                </div>
                <ArrowUpRightIcon className="w-4 h-4 text-[#94A3B8] group-hover:text-[#FFD700] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white group-hover:text-[#FFD700] transition-colors">
                  Trade Signals
                </h3>
                <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                  View educator trade ideas
                </p>
              </div>
            </Link>

            {/* 4. Calculators */}
            <Link
              to="/calculators"
              className="group relative p-5 rounded-[12px] bg-[#091124]/65 border border-[rgba(212,175,55,0.22)] hover:border-[#D4AF37] hover:bg-[#1B3D8A]/25 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(27,61,138,0.38),0_0_16px_rgba(212,175,55,0.18)] transition-all flex flex-col justify-between min-h-[156px]"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/35 flex items-center justify-center shadow-[0_0_14px_rgba(212,175,55,0.16)] group-hover:border-[#FFD700] transition-colors">
                  <CalculatorIcon className="w-6 h-6 text-[#FFD700]" />
                </div>
                <ArrowUpRightIcon className="w-4 h-4 text-[#94A3B8] group-hover:text-[#FFD700] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-white group-hover:text-[#FFD700] transition-colors">
                  Calculators
                </h3>
                <p className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                  Calculate pip, risk &amp; position size
                </p>
              </div>
            </Link>
          </div>

          {/* Educator / Admin Desk Shortcuts (preserved cleanly below main 4-card grid) */}
          {(user?.role === 'educator' || user?.role === 'admin') && (
            <div className="mt-5 pt-5 border-t border-[#D4AF37]/15 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to="/educator/trades"
                className="group flex items-center justify-between p-4 rounded-[12px] bg-[#091124]/55 border border-[#D4AF37]/20 hover:border-[#D4AF37] hover:bg-[#D4AF37]/[0.06] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SignalIcon className="w-5 h-5 text-[#FFD700] flex-shrink-0" />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white group-hover:text-[#FFD700] truncate">Manage Trades</h4>
                    <p className="text-xs text-[#94A3B8] truncate">Publish &amp; edit trade signals</p>
                  </div>
                </div>
                <ArrowUpRightIcon className="w-4 h-4 text-[#94A3B8] group-hover:text-[#FFD700] flex-shrink-0" />
              </Link>

              {user?.role === 'admin' && (
                <>
                  <Link
                    to="/admin/users"
                    className="group flex items-center justify-between p-4 rounded-[12px] bg-[#091124]/55 border border-[#D4AF37]/20 hover:border-[#D4AF37] hover:bg-[#D4AF37]/[0.06] transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <UserGroupIcon className="w-5 h-5 text-[#FFD700] flex-shrink-0" />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white group-hover:text-[#FFD700] truncate">User Management</h4>
                        <p className="text-xs text-[#94A3B8] truncate">Manage member roles &amp; access</p>
                      </div>
                    </div>
                    <ArrowUpRightIcon className="w-4 h-4 text-[#94A3B8] group-hover:text-[#FFD700] flex-shrink-0" />
                  </Link>

                  <Link
                    to="/admin/scanner"
                    className="group flex items-center justify-between p-4 rounded-[12px] bg-[#091124]/55 border border-[#D4AF37]/20 hover:border-[#D4AF37] hover:bg-[#D4AF37]/[0.06] transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ChartBarIcon className="w-5 h-5 text-[#FFD700] flex-shrink-0" />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white group-hover:text-[#FFD700] truncate">Scanner Config</h4>
                        <p className="text-xs text-[#94A3B8] truncate">Configure scanner strategies</p>
                      </div>
                    </div>
                    <ArrowUpRightIcon className="w-4 h-4 text-[#94A3B8] group-hover:text-[#FFD700] flex-shrink-0" />
                  </Link>
                </>
              )}
            </div>
          )}
        </section>
      )}

      {/* BOTTOM ROW: REAL-TIME MARKET TICKER & WATCHLIST */}
      <MarketWatchlistRow title="Real-Time Market Ticker & Watchlist" />
    </div>
  );
};

export default Dashboard;
