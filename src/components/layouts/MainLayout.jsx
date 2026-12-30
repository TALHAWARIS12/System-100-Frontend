import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import NotificationBell from '../NotificationBell';
import BrandLogo from '../BrandLogo';
import StatusBadge from '../StatusBadge';
import ErrorBoundary from '../ErrorBoundary';
import {
  HomeIcon,
  MagnifyingGlassIcon,
  SignalIcon,
  CalculatorIcon,
  CreditCardIcon,
  ArrowRightOnRectangleIcon,
  ChartBarIcon,
  UsersIcon,
  Cog6ToothIcon,
  ServerIcon,
  Bars3Icon,
  XMarkIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  LinkIcon
} from '@heroicons/react/24/outline';

/** Subtle gold cross/star emblem for "FREEDOM STRATEGY / NEHEMIAH 6:3" */
const FreedomCrossStarIcon = ({ className = 'w-[18px] h-[18px]' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Subtle four-point radiant star & cross fusion */}
    <path
      d="M12 2.5V21.5M5.5 9.5H18.5"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M12 5.2L13.3 8.2L16.3 9.5L13.3 10.8L12 13.8L10.7 10.8L7.7 9.5L10.7 8.2L12 5.2Z"
      fill="currentColor"
      fillOpacity="0.24"
      stroke="currentColor"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="9.5" r="1.35" fill="currentColor" />
  </svg>
);

const ROUTE_SUBTITLES = {
  '/dashboard': 'Your Trading Dashboard',
  '/market-data': 'Market Data & Macro Feeds',
  '/gold-scanner': 'Freedom Strategy Nehemiah 6:3',
  '/scanner': 'Real-Time Market Scanner',
  '/trades': 'Multi-Asset Trades Hub',
  '/multi-asset': 'Multi-Asset Trades Hub',
  '/journal': 'Trade Execution Journal',
  '/calendar': 'Economic Calendar',
  '/community': 'Members Community Floor',
  '/performance': 'Performance & Analytics',
  '/calculators': 'Risk & Pip Calculators',
  '/referrals': 'Partner Referral Program',
  '/subscription': 'Gold Circle Membership',
  '/subscription/success': 'Membership Confirmation',
  '/subscription/cancelled': 'Checkout Cancelled',
  '/educator/dashboard': 'Educator Command Desk',
  '/educator/trades': 'Educator Trade Management',
  '/admin/dashboard': 'Executive Admin Overview',
  '/admin/users': 'User Management & Access',
  '/admin/scanner': 'Scanner Configuration',
  '/admin/data-sources': 'Market Data Sources',
};

const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef(null);
  const mainScrollRef = useRef(null);
  const { user, logout, hasActiveSubscription } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Scroll main content back to top on route change
  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
    setSidebarOpen(false);
  }, [location.pathname]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Admin and Educator roles always have full access
  const isPowerUser = user?.role === 'admin' || user?.role === 'educator';
  const hasAccess = isPowerUser || hasActiveSubscription();

  // Exact primary navigation order matching GOLD CIRCLE CAPITAL specification
  const primaryNavigation = [
    { name: 'DASHBOARD', href: '/dashboard', icon: HomeIcon, show: true, keywords: 'home overview kpi stats signals' },
    { name: 'MARKET DATA', href: '/market-data', icon: GlobeAltIcon, show: hasAccess, keywords: 'forex strength chart calendar macro' },
    {
      name: 'FREEDOM STRATEGY',
      sublabel: 'NEHEMIAH 6:3',
      fullName: 'FREEDOM STRATEGY / NEHEMIAH 6:3',
      href: '/gold-scanner',
      icon: FreedomCrossStarIcon,
      show: hasAccess,
      keywords: 'gold xauusd nehemiah freedom strategy scanner'
    },
    { name: 'SCANNER', href: '/scanner', icon: MagnifyingGlassIcon, show: hasAccess, keywords: 'signals technical scanner live' },
    { name: 'TRADES', href: '/trades', icon: SignalIcon, show: hasAccess, keywords: 'multi asset crypto forex indices setups' },
    { name: 'JOURNAL', href: '/journal', icon: BookOpenIcon, show: hasAccess, keywords: 'trade log equity curve notes' },
    { name: 'CALENDAR', href: '/calendar', icon: CalendarDaysIcon, show: hasAccess, keywords: 'economic events high impact news' },
    { name: 'COMMUNITY', href: '/community', icon: ChatBubbleLeftRightIcon, show: hasAccess, keywords: 'chat rooms discussions floor' },
    { name: 'PERFORMANCE', href: '/performance', icon: ChartBarIcon, show: hasAccess, keywords: 'analytics win rate pnl psychology risk' },
    { name: 'CALCULATORS', href: '/calculators', icon: CalculatorIcon, show: hasAccess, keywords: 'pip risk position size lot profit loss' },
  ];

  const accountNavigation = [
    { name: 'REFERRALS', href: '/referrals', icon: LinkIcon, show: hasAccess, keywords: 'affiliate commission invite' },
    { name: 'SUBSCRIPTION', href: '/subscription', icon: CreditCardIcon, show: user?.role === 'client', keywords: 'billing plan membership stripe' },
  ];

  const educatorNav = [
    { name: 'EDUCATOR DESK', href: '/educator/dashboard', icon: ChartBarIcon, show: isPowerUser, keywords: 'educator broadcast' },
    { name: 'MANAGE TRADES', href: '/educator/trades', icon: SignalIcon, show: isPowerUser, keywords: 'create edit publish signals' }
  ];

  const adminNav = [
    { name: 'ADMIN DASHBOARD', href: '/admin/dashboard', icon: ChartBarIcon, show: user?.role === 'admin', keywords: 'admin stats system' },
    { name: 'USER MANAGEMENT', href: '/admin/users', icon: UsersIcon, show: user?.role === 'admin', keywords: 'users accounts roles approval' },
    { name: 'SCANNER CONFIG', href: '/admin/scanner', icon: Cog6ToothIcon, show: user?.role === 'admin', keywords: 'strategies config intervals' },
    { name: 'DATA SOURCES', href: '/admin/data-sources', icon: ServerIcon, show: user?.role === 'admin', keywords: 'api twelvedata alphavantage feeds' }
  ];

  const searchableItems = useMemo(() => {
    return [
      ...primaryNavigation,
      ...accountNavigation,
      ...educatorNav,
      ...adminNav,
    ].filter((item) => item.show);
  }, [hasAccess, isPowerUser, user?.role]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return searchableItems.slice(0, 6);
    return searchableItems.filter((item) => {
      const text = `${item.fullName || item.name} ${item.keywords || ''}`.toLowerCase();
      return text.includes(q);
    });
  }, [searchQuery, searchableItems]);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter' && searchMatches.length > 0) {
      e.preventDefault();
      navigate(searchMatches[0].href);
      setSearchQuery('');
      setSearchFocused(false);
    } else if (e.key === 'Escape') {
      setSearchFocused(false);
    }
  };

  const isRouteActive = (href) => {
    if (location.pathname === href) return true;
    if (href === '/trades' && location.pathname === '/multi-asset') return true;
    return false;
  };

  const renderNavItem = (item) => {
    const isActive = isRouteActive(item.href);
    const IconComp = item.icon;
    return (
      <Link
        key={item.href}
        to={item.href}
        onClick={() => setSidebarOpen(false)}
        className={`group nav-pill ${isActive ? 'nav-pill-active' : ''}`}
      >
        <IconComp
          className={`w-[18px] h-[18px] mr-3 flex-shrink-0 transition-colors ${
            isActive
              ? 'text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.55)]'
              : 'text-[#D4AF37]/80 group-hover:text-[#FFD700]'
          }`}
        />
        <span className="min-w-0 flex-1 leading-tight">
          {item.sublabel ? (
            <>
              <span className="block truncate">{item.name}</span>
              <span
                className={`block text-[10px] tracking-[0.12em] mt-0.5 truncate ${
                  isActive ? 'text-[#E5B83B]' : 'text-[#E5B83B]/75 group-hover:text-[#E5B83B]'
                }`}
              >
                / {item.sublabel}
              </span>
            </>
          ) : (
            <span className="block truncate">{item.name}</span>
          )}
        </span>
      </Link>
    );
  };

  const displayName =
    `${user?.firstName || ''} ${user?.lastName || ''}`.trim().toUpperCase() || 'MEMBER';
  const initials = `${(user?.firstName || 'G')[0]}${(user?.lastName || 'C')[0]}`.toUpperCase();
  const routeSubtitle = ROUTE_SUBTITLES[location.pathname] || 'Your Trading Dashboard';

  const sidebarContent = (
    <div className="gcc-sidebar">
      {/* Subtle top royal cobalt & gold luminance */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#1B3D8A]/30 via-[#D4AF37]/[0.05] to-transparent pointer-events-none" />

      {/* Sidebar Header Brand Area */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-4 h-[76px] border-b border-[rgba(212,175,55,0.15)] shrink-0">
        <Link to="/dashboard" onClick={() => setSidebarOpen(false)} className="min-w-0 flex-1">
          <BrandLogo size="sm" />
        </Link>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <NotificationBell size="sm" align="left" showDot={false} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-full border border-[#D4AF37]/30 text-[#E5B83B] hover:text-[#FFD700] hover:border-[#D4AF37] transition-colors"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Navigation Stack */}
      <nav
        aria-label="Main Navigation"
        className="relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-1"
      >
        {/* Core 10 Menu Items in Exact Specification Order */}
        <div className="space-y-1">
          {primaryNavigation.filter((item) => item.show).map(renderNavItem)}
        </div>

        {/* Account / Membership Links */}
        {accountNavigation.some((item) => item.show) && (
          <div className="pt-4 mt-4 border-t border-[rgba(212,175,55,0.14)] space-y-1">
            <p className="px-3 text-[10px] font-extrabold text-[#E5B83B]/80 uppercase tracking-[0.16em] mb-2">
              Membership
            </p>
            {accountNavigation.filter((item) => item.show).map(renderNavItem)}
          </div>
        )}

        {/* Educator Section */}
        {isPowerUser && (
          <div className="pt-4 mt-4 border-t border-[rgba(212,175,55,0.14)] space-y-1">
            <p className="px-3 text-[10px] font-extrabold text-[#E5B83B]/80 uppercase tracking-[0.16em] mb-2">
              Educator Desk
            </p>
            {educatorNav.map(renderNavItem)}
          </div>
        )}

        {/* Admin Section */}
        {user?.role === 'admin' && (
          <div className="pt-4 mt-4 border-t border-[rgba(212,175,55,0.14)] space-y-1">
            <p className="px-3 text-[10px] font-extrabold text-[#E5B83B]/80 uppercase tracking-[0.16em] mb-2">
              Administration
            </p>
            {adminNav.map(renderNavItem)}
          </div>
        )}
      </nav>

      {/* Sidebar Footer: User Profile Box + Golden LOGOUT Button */}
      <div className="relative z-10 p-3.5 border-t border-[rgba(212,175,55,0.15)] bg-[#081024]/70 shrink-0">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/40 to-transparent pointer-events-none" />

        {/* User Profile Box */}
        <div className="flex items-center gap-3 p-2.5 mb-3 rounded-[10px] bg-[#13224B]/65 border border-[rgba(212,175,55,0.22)]">
          <div className="relative flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1B3D8A] via-[#13224B] to-[#091124] border-2 border-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.28)] flex items-center justify-center">
              <span className="text-xs font-extrabold text-[#FFD700] tracking-wider">
                {initials}
              </span>
            </div>
            <span
              title="Online"
              className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#10B981] rounded-full border-2 border-[#0A132B] shadow-[0_0_8px_#10B981]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-white truncate uppercase tracking-[0.06em]">
              {displayName}
            </p>
            <p className="text-[11px] text-[#94A3B8] truncate mt-0.5">
              {user?.email || 'member@goldcirclecapital.com'}
            </p>
          </div>
        </div>

        {/* LOGOUT Button with Golden Exit Icon & Golden Border */}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-[10px] text-xs font-extrabold uppercase tracking-[0.12em] text-[#E5B83B] hover:text-[#FFD700] bg-[#D4AF37]/[0.06] hover:bg-[#D4AF37]/[0.14] border border-[#D4AF37]/50 hover:border-[#FFD700] shadow-[0_0_12px_rgba(212,175,55,0.1)] hover:shadow-[0_0_18px_rgba(212,175,55,0.24)] transition-all"
        >
          <ArrowRightOnRectangleIcon className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
          <span>LOGOUT</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="gcc-shell">
      {/* Subtle Ambient Royal Cobalt & Gold Depth Layer */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-28 left-48 w-[480px] h-[480px] rounded-full bg-[#1B3D8A]/25 blur-[120px]" />
        <div className="absolute top-1/4 -right-24 w-[380px] h-[380px] rounded-full bg-[#D4AF37]/[0.06] blur-[110px]" />
        <div className="absolute -bottom-32 left-1/3 w-[520px] h-[520px] rounded-full bg-[#1B3D8A]/20 blur-[130px]" />
      </div>

      {/* Desktop Pinned Left Sidebar */}
      <aside className="hidden lg:block shrink-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Collapsible Sidebar Overlay & Drawer */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-[#060B18]/78 backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={`lg:hidden fixed inset-y-0 left-0 z-50 transform transition-transform duration-200 ease-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Right Column: Global Top Header + Independently Scrolling Main Canvas */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative z-10">
        {/* Global Pinned Top Header */}
        <header className="gcc-header px-4 sm:px-6 py-3.5">
          <div className="flex items-center justify-between gap-3 sm:gap-4 min-w-0">
            {/* Left Side: Mobile Golden Hamburger + Greeting & Subtitle */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-[10px] border border-[#D4AF37]/45 bg-[#D4AF37]/10 text-[#FFD700] hover:bg-[#D4AF37]/20 hover:border-[#FFD700] shadow-[0_0_12px_rgba(212,175,55,0.18)] transition-all flex-shrink-0"
              >
                <Bars3Icon className="w-5 h-5" />
              </button>

              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-extrabold text-white tracking-tight truncate leading-snug">
                  Welcome back, {user?.firstName || 'Trader'}!
                </h1>
                <p className="text-xs text-[#94A3B8] truncate">
                  {routeSubtitle} <span className="text-[#D4AF37] mx-1">&bull;</span> Gold Circle Capital
                </p>
              </div>
            </div>

            {/* Right Side: Search Capsule + Gold Bell + Subscription Pill + LIVE PLATFORM Pill */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              {/* Capsule Search Bar */}
              <div ref={searchRef} className="relative hidden md:block w-48 xl:w-60">
                <div className="flex items-center rounded-full bg-[#091124]/80 border border-[#D4AF37]/28 focus-within:border-[#D4AF37] focus-within:shadow-[0_0_14px_rgba(212,175,55,0.2)] px-3.5 py-1.5 transition-all">
                  <MagnifyingGlassIcon className="w-4 h-4 text-[#E5B83B] mr-2 flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchFocused(true);
                    }}
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search..."
                    aria-label="Search navigation"
                    className="w-full bg-transparent text-xs text-white placeholder-[#94A3B8] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="text-[#94A3B8] hover:text-white ml-1"
                    >
                      <XMarkIcon className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Quick-Jump Search Results */}
                {searchFocused && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-[#13224B]/95 backdrop-blur-[16px] border border-[#D4AF37]/35 rounded-[12px] shadow-[0_14px_36px_rgba(6,11,24,0.82),0_0_14px_rgba(212,175,55,0.16)] overflow-hidden z-50">
                    <div className="px-3.5 py-2 border-b border-[#D4AF37]/15 bg-[#091124]/50">
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5B83B]">
                        Quick Navigation
                      </span>
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1">
                      {searchMatches.length === 0 ? (
                        <p className="px-4 py-4 text-xs text-[#94A3B8] text-center">
                          No matching sections
                        </p>
                      ) : (
                        searchMatches.map((item) => {
                          const IconComp = item.icon;
                          return (
                            <button
                              key={item.href}
                              type="button"
                              onClick={() => {
                                navigate(item.href);
                                setSearchQuery('');
                                setSearchFocused(false);
                              }}
                              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-bold text-[#E2E8F0] hover:bg-[#D4AF37]/12 hover:text-[#FFD700] transition-colors"
                            >
                              <IconComp className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
                              <span className="truncate uppercase tracking-wider">
                                {item.fullName || item.name}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Gold Notification Bell with Indicator Dot */}
              <NotificationBell size="md" align="right" showDot />

              {/* Status Pill 1: Subscription Activated Green-Gold Capsule */}
              {hasAccess ? (
                <StatusBadge
                  variant="sub-active"
                  className="hidden xl:inline-flex !normal-case !tracking-normal !text-[11px] !font-semibold !px-3.5 !py-1.5"
                >
                  Subscription activated successfully!
                </StatusBadge>
              ) : (
                <Link
                  to="/subscription"
                  className="hidden xl:inline-flex badge badge-gold !py-1.5 !px-3.5 hover:border-[#FFD700] transition-colors"
                >
                  Activate Subscription
                </Link>
              )}

              {/* Status Pill 2: ● LIVE PLATFORM (Gold Border, Gold Text, Small Gold Dot) */}
              <StatusBadge
                variant="live-gold"
                className="hidden sm:inline-flex !px-3.5 !py-1.5 !text-[11px]"
              >
                LIVE PLATFORM
              </StatusBadge>
            </div>
          </div>
        </header>

        {/* Independently Scrolling Main Content Area (Consistent 24px Padding) */}
        <main ref={mainScrollRef} className="gcc-main-scroll">
          <div className="max-w-[1600px] mx-auto w-full min-w-0">
            <ErrorBoundary resetKey={location.pathname}>
              <Outlet />
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
