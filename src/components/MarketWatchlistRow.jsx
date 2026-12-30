import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useWebSocket from '../hooks/useWebSocket';
import GoldSparkline from './GoldSparkline';

const DEFAULT_WATCHLIST = [
  {
    symbol: 'EURUSD',
    display: 'EUR/USD',
    name: 'Euro / US Dollar',
    price: 1.06228,
    decimals: 5,
    change: -0.02,
    changeDecimals: 2,
    sparkline: [1.0631, 1.0629, 1.0632, 1.0627, 1.0625, 1.0628, 1.0624, 1.06228],
    route: '/market-data',
  },
  {
    symbol: 'GBPUSD',
    display: 'GBP/USD',
    name: 'British Pound / US Dollar',
    price: 1.27273,
    decimals: 5,
    change: -0.01,
    changeDecimals: 2,
    sparkline: [1.2734, 1.2731, 1.2733, 1.2729, 1.2730, 1.2726, 1.2728, 1.27273],
    route: '/market-data',
  },
  {
    symbol: 'USDJPY',
    display: 'USD/JPY',
    name: 'US Dollar / Japanese Yen',
    price: 162.260,
    decimals: 3,
    change: -0.26,
    changeDecimals: 2,
    sparkline: [162.78, 162.65, 162.71, 162.52, 162.48, 162.39, 162.31, 162.260],
    route: '/market-data',
  },
  {
    symbol: 'XAUUSD',
    display: 'XAU/USD',
    name: 'Gold Spot / US Dollar',
    price: 3545.82,
    decimals: 2,
    change: 0.048,
    changeDecimals: 3,
    sparkline: [3538.4, 3540.1, 3539.2, 3542.6, 3541.8, 3543.9, 3544.5, 3545.82],
    route: '/gold-scanner',
    featured: true,
  },
];

const formatPrice = (val, decimals) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return '—';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/**
 * Shared 4-card Real-Time Market Ticker & Watchlist row
 * Used on both the Trading Dashboard (bottom row) and Market Data (upper ticker row).
 */
const MarketWatchlistRow = ({
  title = 'Real-Time Market Ticker & Watchlist',
  showHeader = true,
  onSelectSymbol = null,
}) => {
  const navigate = useNavigate();
  const { on, off } = useWebSocket();
  const [items, setItems] = useState(DEFAULT_WATCHLIST);

  useEffect(() => {
    const handleMarketUpdate = (data) => {
      if (!data?.pair) return;
      const cleanPair = String(data.pair).toUpperCase().replace('/', '');
      const latestPrice =
        data.price ??
        data.close ??
        data.candles?.[data.candles.length - 1]?.close;
      if (latestPrice == null || !Number.isFinite(Number(latestPrice))) return;

      const numericPrice = Number(latestPrice);
      setItems((prev) =>
        prev.map((item) => {
          if (item.symbol !== cleanPair) return item;
          const prevClose = item.price || numericPrice;
          const computedChange =
            data.changePercent != null
              ? Number(data.changePercent)
              : prevClose > 0
              ? ((numericPrice - prevClose) / prevClose) * 100
              : item.change;
          const nextSpark = [...item.sparkline.slice(-7), numericPrice];
          return {
            ...item,
            price: numericPrice,
            change: Number.isFinite(computedChange) ? computedChange : item.change,
            sparkline: nextSpark,
          };
        })
      );
    };

    on('market:update', handleMarketUpdate);
    return () => off('market:update');
  }, [on, off]);

  const handleCardClick = (item) => {
    if (typeof onSelectSymbol === 'function') {
      onSelectSymbol(item.symbol);
    } else if (item.route) {
      navigate(item.route);
    }
  };

  return (
    <section aria-label="Real-Time Market Ticker and Watchlist" className="space-y-4">
      {showHeader && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700]" />
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-[#E5B83B]">
              {title}
            </h2>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#94A3B8]">
            Live Institutional Feed
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {items.map((item) => {
          const isUp = item.change >= 0;
          return (
            <button
              key={item.symbol}
              type="button"
              onClick={() => handleCardClick(item)}
              className={`group text-left rounded-[12px] p-4 bg-[#13224B]/75 backdrop-blur-[16px] border transition-all duration-200 relative overflow-hidden ${
                item.featured
                  ? 'border-[#D4AF37]/40 shadow-[0_4px_22px_rgba(27,61,138,0.32),0_0_12px_rgba(212,175,55,0.16)]'
                  : 'border-[rgba(212,175,55,0.22)] shadow-[0_4px_20px_rgba(27,61,138,0.25),0_0_1px_rgba(212,175,55,0.15)]'
              } hover:border-[#D4AF37] hover:bg-[#13224B]/90 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(27,61,138,0.38),0_0_18px_rgba(212,175,55,0.2)]`}
            >
              {/* Subtle top metallic gold edge */}
              <div className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent pointer-events-none" />

              <div className="flex items-start justify-between gap-2 mb-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-white tracking-wide group-hover:text-[#FFD700] transition-colors">
                      {item.display}
                    </span>
                    {item.featured && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider bg-[#D4AF37]/15 text-[#FFD700] border border-[#D4AF37]/35">
                        GOLD
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#94A3B8] truncate mt-0.5">{item.name}</p>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold font-mono tabular-nums flex-shrink-0 border ${
                    isUp
                      ? 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/35'
                      : 'bg-[#EF4444]/15 text-[#F87171] border-[#EF4444]/35'
                  }`}
                >
                  <span aria-hidden="true">{isUp ? '▲' : '▼'}</span>
                  <span>
                    {isUp ? '+' : ''}
                    {item.change.toFixed(item.changeDecimals)}%
                  </span>
                </span>
              </div>

              <div className="flex items-end justify-between gap-3 pt-1">
                <p className="text-2xl font-extrabold font-mono tabular-nums text-white tracking-tight">
                  {formatPrice(item.price, item.decimals)}
                </p>
                <GoldSparkline
                  data={item.sparkline}
                  width={92}
                  height={30}
                  strokeColor="#D4AF37"
                  highlightColor="#FFD700"
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default MarketWatchlistRow;
