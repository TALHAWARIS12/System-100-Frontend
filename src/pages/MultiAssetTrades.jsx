import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import useAuthStore from '../store/authStore';
import UnlimitedBadge from '../components/UnlimitedBadge';
import UpsellModal from '../components/UpsellModal';
import StatusBadge from '../components/StatusBadge';

const MultiAssetTrades = () => {
  const { user, isUnlimitedTier } = useAuthStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeTimeframe, setActiveTimeframe] = useState('all');
  const [trades, setTrades] = useState([]);
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpsell, setShowUpsell] = useState(false);
  const [cryptoPrices, setCryptoPrices] = useState({});

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      if (!document.hidden) fetchData();
    }, 60000);
    return () => clearInterval(interval);
  }, [activeCategory, activeTimeframe]);

  const fetchData = async () => {
    try {
      const params = {};
      if (activeCategory !== 'all') params.category = activeCategory;
      if (activeTimeframe !== 'all') params.timeframe = activeTimeframe;

      const [tradesRes, signalsRes, marketRes] = await Promise.all([
        api.get('/trades', { params }).catch(() => ({ data: { trades: [] } })),
        api.get('/signals', { params }).catch(() => ({ data: { signals: [] } })),
        api.get('/market-data/latest').catch(() => ({ data: { prices: {} } }))
      ]);

      setTrades(tradesRes.data?.trades || []);
      setSignals(signalsRes.data?.signals || []);
      setCryptoPrices(marketRes.data?.prices || {});
    } catch (err) {
      console.error('Fetch multi-asset trades error:', err);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'all', label: 'All Assets', icon: '🌐' },
    { id: 'forex', label: 'Forex Currencies', icon: '💱' },
    { id: 'crypto', label: 'Crypto (BTC/ETH/SOL/XRP)', icon: '₿' },
    { id: 'indices', label: 'Indices & Commodities', icon: '📈' }
  ];

  const timeframes = [
    { id: 'all', label: 'All Timeframes' },
    { id: '15m', label: '15 Min (15m)' },
    { id: '1h', label: '1 Hour (1h)' },
    { id: '4h', label: '4 Hours (4h)' },
    { id: '1d', label: 'Daily (1d)' }
  ];

  return (
    <div className="space-y-6 slide-in">
      {/* Header Banner */}
      <div className="gold-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="metric-label mb-1">Curated Trade Execution</p>
          <div className="flex flex-wrap items-center gap-3 mb-1.5">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Multi-Asset Trades Hub
            </h1>
            <UnlimitedBadge onClick={() => setShowUpsell(true)} />
            <StatusBadge variant="live">LIVE FEEDS</StatusBadge>
          </div>
          <p className="text-[#94A3B8] text-sm">
            Professional educator calls and automated setups across Forex, Crypto, Indices &amp; Commodities.
          </p>
        </div>

        <div className="gcc-well px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="metric-label !text-[10px]">Live Spot</span>
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono font-bold tabular-nums">
            <span className="text-[#34D399]">BTC ${cryptoPrices['BTCUSD']?.price?.toLocaleString() || '---'}</span>
            <span className="text-[#34D399]">ETH ${cryptoPrices['ETHUSD']?.price?.toLocaleString() || '---'}</span>
            <span className="text-[#E5B83B]">SOL ${cryptoPrices['SOLUSD']?.price?.toLocaleString() || '---'}</span>
            <span className="text-[#93C5FD]">XRP ${cryptoPrices['XRPUSD']?.price?.toLocaleString() || '---'}</span>
          </div>
        </div>
      </div>

      {/* Category & Timeframe Controls */}
      <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center">
        <div className="tab-group">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`tab-pill ${activeCategory === cat.id ? 'tab-pill-active' : ''}`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        <div className="tab-group">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#E5B83B] px-2.5 self-center">
            Timeframe:
          </span>
          {timeframes.map((tf) => (
            <button
              key={tf.id}
              onClick={() => setActiveTimeframe(tf.id)}
              className={`tab-pill !py-1.5 !px-3 text-xs ${activeTimeframe === tf.id ? 'tab-pill-active' : ''}`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Trades Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#D4AF37]/25 border-t-[#FFD700] rounded-full animate-spin mx-auto" />
          <p className="text-[#94A3B8] text-sm">Loading multi-asset setups...</p>
        </div>
      ) : trades.length === 0 && signals.length === 0 ? (
        <div className="card p-12 text-center space-y-3">
          <div className="text-4xl">📡</div>
          <h3 className="text-xl font-extrabold text-white">No Active Trades in Selected View</h3>
          <p className="text-[#94A3B8] text-sm max-w-md mx-auto">
            Our educator scanner and automated engines are monitoring real-time feeds for {activeCategory} on {activeTimeframe}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[
            ...trades.map((t) => ({ ...t, isTrade: true })),
            ...signals.map((s) => {
              const assetUpper = (s.asset || '').toUpperCase();
              let detectedCat = s.category;
              if (!detectedCat || detectedCat === 'Automated Signal') {
                if (['BTC', 'ETH', 'SOL', 'XRP', 'DOGE', 'ADA', 'BNB', 'LTC'].some((c) => assetUpper.includes(c))) {
                  detectedCat = 'Crypto';
                } else if (['US30', 'NAS100', 'SPX', 'DJI', 'XAU', 'XAG'].some((i) => assetUpper.includes(i))) {
                  detectedCat = 'Indices';
                } else {
                  detectedCat = 'Forex';
                }
              }
              return {
                id: s.id,
                asset: s.asset,
                direction: s.direction,
                entry: s.entry,
                stopLoss: s.stopLoss,
                takeProfit1: s.takeProfit || s.takeProfit1,
                takeProfit2: s.takeProfit2,
                takeProfit3: s.takeProfit3,
                timeframe: s.timeframe,
                category: detectedCat,
                status: s.status || 'active',
                educator: { firstName: s.pattern || 'Automated Strategy' },
                isTrade: false,
                rrRatio: s.rrRatio
              };
            })
          ]
            .filter((trade) => {
              if (activeCategory !== 'all') {
                const cat = (trade.category || '').toLowerCase();
                if (activeCategory === 'crypto' && !cat.includes('crypto')) return false;
                if (activeCategory === 'forex' && !cat.includes('forex')) return false;
                if (activeCategory === 'indices' && !cat.includes('indices') && !cat.includes('commodities')) return false;
              }
              if (activeTimeframe !== 'all') {
                const tf = (trade.timeframe || '').toLowerCase();
                const actTf = activeTimeframe.toLowerCase();
                if (actTf === '1d' && !['1d', 'daily', '1day'].includes(tf)) return false;
                if (actTf === '4h' && !['4h', '240min'].includes(tf)) return false;
                if (actTf === '1h' && !['1h', '60min'].includes(tf)) return false;
                if (actTf === '15m' && !['15m', '15min'].includes(tf)) return false;
              }
              return true;
            })
            .map((trade) => (
              <div
                key={trade.id}
                className="card card-interactive p-6 space-y-5 group"
              >
                {/* Card Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xl font-extrabold text-white tracking-wide group-hover:text-[#FFD700] transition-colors">
                        {trade.asset}
                      </span>
                      <span className="badge badge-cobalt !px-2 !py-0.5 !text-[10px]">
                        {trade.timeframe || '1h'}
                      </span>
                    </div>
                    <span className="text-xs text-[#94A3B8] capitalize mt-1 inline-block">
                      {trade.category || 'Forex'}
                    </span>
                  </div>

                  <div className="flex flex-col items-end space-y-1.5">
                    <span
                      className={`badge ${trade.direction === 'buy' ? 'badge-green' : 'badge-red'}`}
                    >
                      {trade.direction}
                    </span>
                    <span className="text-[10px] text-[#E5B83B] font-mono uppercase">
                      Status: {trade.status}
                    </span>
                  </div>
                </div>

                {/* Price Levels Grid */}
                <div className="grid grid-cols-2 gap-3 gcc-well p-4 text-sm">
                  <div>
                    <div className="metric-label !text-[10px]">Entry</div>
                    <div className="font-mono font-extrabold text-white mt-0.5 tabular-nums">{trade.entry}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#F87171] uppercase font-bold tracking-wider">Stop Loss</div>
                    <div className="font-mono font-extrabold text-[#F87171] mt-0.5 tabular-nums">{trade.stopLoss}</div>
                  </div>

                  <div className="col-span-2 pt-2.5 border-t border-[#D4AF37]/15 space-y-2">
                    <div className="text-[11px] text-[#94A3B8] font-semibold">Independent Take Profits:</div>
                    <div className="grid grid-cols-3 gap-2 font-mono text-xs text-center tabular-nums">
                      <div className="bg-[#10B981]/10 border border-[#10B981]/30 p-2 rounded-lg">
                        <div className="text-[10px] text-[#34D399] font-bold">TP1</div>
                        <div className="text-white font-bold mt-0.5">{trade.takeProfit1 || trade.takeProfit}</div>
                      </div>
                      <div className="bg-[#10B981]/10 border border-[#10B981]/30 p-2 rounded-lg">
                        <div className="text-[10px] text-[#34D399] font-bold">TP2</div>
                        <div className="text-white font-bold mt-0.5">{trade.takeProfit2 || '---'}</div>
                      </div>
                      <div className="bg-[#10B981]/10 border border-[#10B981]/30 p-2 rounded-lg">
                        <div className="text-[10px] text-[#34D399] font-bold">TP3</div>
                        <div className="text-white font-bold mt-0.5">{trade.takeProfit3 || '---'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex justify-between items-center text-xs text-[#94A3B8] pt-2 border-t border-[#D4AF37]/15">
                  <div>
                    Educator:{' '}
                    <span className="text-white font-semibold">
                      {trade.educator?.firstName || 'Gold Circle Educator'}
                    </span>
                  </div>
                  {trade.rrRatio && (
                    <div className="font-mono text-[#FFD700] font-extrabold">
                      R:R 1:{trade.rrRatio}
                    </div>
                  )}
                </div>
              </div>
            ))}
        </div>
      )}

      <UpsellModal isOpen={showUpsell} onClose={() => setShowUpsell(false)} featureName="Multi-Asset Trades Hub" />
    </div>
  );
};

export default MultiAssetTrades;
