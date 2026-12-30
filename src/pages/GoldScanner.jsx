import React, { useState, useEffect, useCallback, useMemo } from 'react';
import api from '../utils/api';
import useWebSocket from '../hooks/useWebSocket';
import toast from 'react-hot-toast';
import StatusBadge from '../components/StatusBadge';

/** Crisp vector Gold Medal emblem for XAUUSD */
const GoldMedalIcon = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="12" cy="9.5" r="5.5" stroke="#FFD700" strokeWidth="1.8" fill="rgba(212,175,55,0.22)" />
    <path
      d="M12 6.8L12.8 8.4L14.6 8.7L13.3 9.9L13.6 11.7L12 10.8L10.4 11.7L10.7 9.9L9.4 8.7L11.2 8.4L12 6.8Z"
      fill="#FFD700"
    />
    <path
      d="M9.2 14.3L7.5 21L12 18.8L16.5 21L14.8 14.3"
      stroke="#D4AF37"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const formatMarketPrice = (val, pair = 'XAUUSD') => {
  if (val == null || !Number.isFinite(Number(val))) return '----.--';
  const num = Number(val);
  const decimals = pair.includes('JPY') ? 3 : pair.startsWith('EUR') || pair.startsWith('GBP') ? 5 : 2;
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/** Compute 14-period rolling ATR series from OHLC candles */
const computeAtrSeries = (candles, period = 14) => {
  if (!Array.isArray(candles) || candles.length < 2) return [];
  const trs = [];
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    const prevClose = Number(candles[i - 1].close);
    const high = Number(c.high);
    const low = Number(c.low);
    const tr = Math.max(high - low, Math.abs(high - prevClose), Math.abs(low - prevClose));
    trs.push(Number.isFinite(tr) ? tr : 0);
  }
  const atr = [];
  let sum = 0;
  for (let i = 0; i < trs.length; i++) {
    sum += trs[i];
    if (i >= period) sum -= trs[i - period];
    const denom = Math.min(i + 1, period);
    atr.push(sum / denom);
  }
  return atr;
};

const GoldScanner = () => {
  const [scannerState, setScannerState] = useState(null);
  const [signals, setSignals] = useState([]);
  const [prices, setPrices] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [activeTimeframe, setActiveTimeframe] = useState('15m');
  const [selectedPair, setSelectedPair] = useState('XAUUSD');
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const { on, off, subscribeToScanner, connected } = useWebSocket();

  const availablePairs = [
    { symbol: 'XAUUSD', name: 'Gold (XAU/USD)', medal: true, tag: 'FLAGSHIP' },
    { symbol: 'EURUSD', name: 'Euro (EUR/USD)', icon: '€' },
    { symbol: 'GBPUSD', name: 'Pound (GBP/USD)', icon: '£' },
    { symbol: 'GBPJPY', name: 'Pound Yen (GBP/JPY)', icon: '¥' },
    { symbol: 'XAGUSD', name: 'Silver (XAG/USD)', icon: 'Ag' },
    { symbol: 'US30USD', name: 'US30 Index', icon: '30' }
  ];

  const fetchData = useCallback(async () => {
    try {
      const [stateRes, signalsRes, pricesRes] = await Promise.all([
        api.get('/gold-scanner/state').catch(() => ({ data: { state: null } })),
        api.get(`/gold-scanner/signals?active=true&limit=10&pair=${selectedPair}`).catch(() => ({ data: { signals: [] } })),
        api.get(`/gold-scanner/prices?pair=${selectedPair}`).catch(() => ({ data: { data: null } }))
      ]);
      setScannerState(stateRes.data.state);
      const uniqueSignals = Array.from(new Map((signalsRes.data.signals || []).map((s) => [s.id, s])).values());
      setSignals(uniqueSignals.filter((s) => s.pair === selectedPair));
      setPrices(pricesRes.data.data);
    } catch (error) {
      console.error('Gold scanner fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedPair]);

  useEffect(() => {
    fetchData();
    subscribeToScanner();

    on('scanner:newSignal', (signal) => {
      if (signal.pair === selectedPair) {
        setSignals((prev) => {
          const exists = prev.some((s) => s.id === signal.id);
          if (exists) return prev;
          return [signal, ...prev].slice(0, 10);
        });
        const pairInfo = availablePairs.find((p) => p.symbol === signal.pair);
        toast.success(`New ${pairInfo?.name || signal.pair} ${signal.signalType.toUpperCase()} Signal @ ${signal.entry}`);
      }
    });

    on('market:update', (data) => {
      if (data.pair === selectedPair) {
        setPrices((prev) => ({ ...prev, ...data }));
      }
    });

    const interval = setInterval(() => {
      if (!document.hidden) fetchData();
    }, 60000);

    return () => {
      off('scanner:newSignal');
      off('market:update');
      clearInterval(interval);
    };
  }, [selectedPair, fetchData]);

  const triggerScan = async () => {
    setScanning(true);
    try {
      const res = await api.post('/gold-scanner/scan');
      if (res.data.result?.signal) {
        toast.success('Signal detected!');
        fetchData();
      } else {
        toast('Scan complete — no new signal at this time', { icon: '🔍' });
      }
    } catch (error) {
      toast.error('Scan failed');
    } finally {
      setScanning(false);
    }
  };

  const candlesSlice = useMemo(() => {
    return Array.isArray(prices?.candles) ? prices.candles.slice(-50) : [];
  }, [prices]);

  const atrSeries = useMemo(() => {
    const rawAtr = prices?.indicators?.atr?.values || (Array.isArray(prices?.indicators?.atr) ? prices.indicators.atr : null);
    if (Array.isArray(rawAtr) && rawAtr.length >= 2) return rawAtr.slice(-candlesSlice.length);
    return computeAtrSeries(candlesSlice, 14);
  }, [prices, candlesSlice]);

  const currentPrice = candlesSlice[candlesSlice.length - 1]?.close;
  const prevPrice = candlesSlice[candlesSlice.length - 2]?.close;
  const priceChange =
    currentPrice && prevPrice
      ? (((currentPrice - prevPrice) / prevPrice) * 100).toFixed(3)
      : '0.000';
  const isPositive = Number(priceChange) >= 0;

  const ma20Current =
    prices?.indicators?.ma20?.current ??
    prices?.indicators?.ma20?.[prices?.indicators?.ma20?.length - 1];
  const ma50Current =
    prices?.indicators?.ma50?.current ??
    prices?.indicators?.ma50?.[prices?.indicators?.ma50?.length - 1];
  const rsiCurrent =
    prices?.indicators?.rsi?.current ??
    prices?.indicators?.rsi?.[prices?.indicators?.rsi?.length - 1];
  const atrCurrent =
    prices?.indicators?.atr?.current ??
    (typeof prices?.indicators?.atr === 'number'
      ? prices.indicators.atr
      : atrSeries[atrSeries.length - 1]);

  // Featured signal callout for chart overlay (matches timeframe or falls back to latest pair signal)
  const chartSignal = useMemo(() => {
    const tfMatch = signals.find((s) => (s.timeframe || '').toLowerCase() === activeTimeframe.toLowerCase());
    return tfMatch || signals[0] || null;
  }, [signals, activeTimeframe]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-[#D4AF37]/25 border-t-[#FFD700] rounded-full animate-spin mx-auto mb-4" />
          <p className="metric-label">Initializing Freedom Strategy Nehemiah 6:3...</p>
        </div>
      </div>
    );
  }

  const selectedPairInfo = availablePairs.find((p) => p.symbol === selectedPair);
  const hoveredCandle = hoveredIdx != null ? candlesSlice[hoveredIdx] : null;

  return (
    <div className="space-y-6 slide-in">
      {/* Header Banner */}
      <div className="gold-card p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="metric-label mb-1">Flagship Institutional Engine</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white uppercase tracking-wide">
            FREEDOM STRATEGY <span className="text-gold-metallic">NEHEMIAH 6:3</span>
          </h1>
          <p className="text-[#94A3B8] mt-1 font-mono text-xs sm:text-sm">
            {selectedPair} <span className="text-[#D4AF37]">&bull;</span> Freedom Strategy <span className="text-[#D4AF37]">&bull;</span> Real-Time Analysis
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge variant={connected ? 'live-gold' : 'danger'} pulse={connected}>
            {connected ? 'LIVE' : 'OFFLINE'}
          </StatusBadge>
          <button
            type="button"
            onClick={triggerScan}
            disabled={scanning}
            className="btn btn-gold px-6 py-2.5 pulse-glow"
          >
            {scanning ? 'SCANNING...' : '⚡ SCAN NOW'}
          </button>
        </div>
      </div>

      {/* Asset Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {availablePairs.map((pair) => {
          const isActive = selectedPair === pair.symbol;
          return (
            <button
              key={pair.symbol}
              type="button"
              onClick={() => setSelectedPair(pair.symbol)}
              className={`group flex items-center justify-center gap-2.5 px-3.5 py-3 rounded-[12px] font-extrabold text-xs uppercase tracking-[0.1em] transition-all border ${
                isActive
                  ? 'bg-gradient-to-r from-[#D4AF37]/22 via-[#D4AF37]/14 to-[#A37E1E]/18 text-white border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.25),inset_0_0_12px_rgba(255,215,0,0.08)]'
                  : 'bg-[#13224B]/70 text-[#94A3B8] border-[rgba(212,175,55,0.20)] hover:border-[#D4AF37]/50 hover:text-white hover:bg-[#1B3D8A]/35'
              }`}
            >
              {pair.medal ? (
                <GoldMedalIcon className="w-5 h-5 flex-shrink-0" />
              ) : (
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold flex-shrink-0 border ${
                    isActive
                      ? 'bg-[#D4AF37]/20 border-[#FFD700] text-[#FFD700]'
                      : 'bg-[#091124]/70 border-[#D4AF37]/25 text-[#E5B83B]'
                  }`}
                >
                  {pair.icon}
                </span>
              )}
              <span className="truncate">{pair.symbol}</span>
            </button>
          );
        })}
      </div>

      {/* Price & Indicators Panel + Timeframe Pills */}
      <div className="gold-card p-6 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          {/* Huge Price Readout */}
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              {selectedPairInfo?.medal ? (
                <GoldMedalIcon className="w-7 h-7" />
              ) : (
                <span className="w-7 h-7 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-xs font-extrabold text-[#FFD700]">
                  {selectedPairInfo?.icon}
                </span>
              )}
              <h2 className="text-xl font-extrabold text-white tracking-wide">{selectedPair}</h2>
              <span className="badge badge-gold !text-[10px]">{selectedPairInfo?.name}</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3.5">
              <span className="text-4xl sm:text-5xl font-extrabold text-gold-metallic font-mono tabular-nums tracking-tight">
                {formatMarketPrice(currentPrice, selectedPair)}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-extrabold font-mono border ${
                  isPositive
                    ? 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/35'
                    : 'bg-[#EF4444]/15 text-[#F87171] border-[#EF4444]/35'
                }`}
              >
                <span>{isPositive ? '▲' : '▼'}</span>
                <span>
                  {isPositive ? '+' : ''}
                  {priceChange}%
                </span>
              </span>
            </div>
          </div>

          {/* 4 Indicator Readout Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1 xl:max-w-2xl">
            <div className="gcc-well p-3.5 text-center border-[#FFD700]/25">
              <p className="metric-label !text-[10px]">MA20</p>
              <p className="text-lg font-extrabold text-[#FFD700] font-mono tabular-nums mt-1">
                {ma20Current != null ? Number(ma20Current).toFixed(2) : '—'}
              </p>
            </div>
            <div className="gcc-well p-3.5 text-center border-[#F59E0B]/25">
              <p className="metric-label !text-[10px]">MA50</p>
              <p className="text-lg font-extrabold text-[#F59E0B] font-mono tabular-nums mt-1">
                {ma50Current != null ? Number(ma50Current).toFixed(2) : '—'}
              </p>
            </div>
            <div className="gcc-well p-3.5 text-center border-[#38BDF8]/25">
              <p className="metric-label !text-[10px]">RSI</p>
              <p
                className={`text-lg font-extrabold font-mono tabular-nums mt-1 ${
                  (rsiCurrent || 50) > 70
                    ? 'text-[#F87171]'
                    : (rsiCurrent || 50) < 30
                    ? 'text-[#34D399]'
                    : 'text-[#38BDF8]'
                }`}
              >
                {rsiCurrent != null ? Number(rsiCurrent).toFixed(1) : '—'}
              </p>
            </div>
            <div className="gcc-well p-3.5 text-center border-[#D4AF37]/25">
              <p className="metric-label !text-[10px]">ATR</p>
              <p className="text-lg font-extrabold text-[#E5B83B] font-mono tabular-nums mt-1">
                {atrCurrent != null ? Number(atrCurrent).toFixed(2) : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Timeframe Pill Buttons + Legend Strip */}
        <div className="pt-4 border-t border-[#D4AF37]/15 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#94A3B8] mr-1">
              Timeframe
            </span>
            <div className="tab-group">
              {[
                { id: '15m', label: '15M' },
                { id: '1h', label: '1H' },
                { id: '4h', label: '4H' }
              ].map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setActiveTimeframe(tf.id)}
                  className={`tab-pill !py-1.5 !px-4 text-xs font-extrabold ${
                    activeTimeframe === tf.id ? 'tab-pill-active' : ''
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#94A3B8]">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#FFD700] inline-block" /> MA20 (Gold)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#F59E0B] inline-block" /> MA50 (Amber)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#38BDF8] inline-block border-t border-dashed border-[#38BDF8]" /> Bollinger (Cyan)
            </span>
          </div>
        </div>
      </div>

      {/* CHART CONTAINER: MULTI-INDICATOR FULL-SPECTRUM MARKET ANALYSIS */}
      <div className="gold-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="metric-label mb-0.5">Technical Telemetry Suite</p>
            <h3 className="text-base sm:text-lg font-extrabold text-white uppercase tracking-[0.08em]">
              MULTI-INDICATOR FULL-SPECTRUM MARKET ANALYSIS
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hoveredCandle && (
              <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#091124]/85 border border-[#D4AF37]/30 text-[11px] font-mono tabular-nums">
                <span className="text-[#94A3B8]">O <strong className="text-white">{Number(hoveredCandle.open).toFixed(2)}</strong></span>
                <span className="text-[#94A3B8]">H <strong className="text-[#34D399]">{Number(hoveredCandle.high).toFixed(2)}</strong></span>
                <span className="text-[#94A3B8]">L <strong className="text-[#F87171]">{Number(hoveredCandle.low).toFixed(2)}</strong></span>
                <span className="text-[#94A3B8]">C <strong className="text-[#FFD700]">{Number(hoveredCandle.close).toFixed(2)}</strong></span>
              </div>
            )}

            {chartSignal && (
              <span
                className={`badge !px-3.5 !py-1.5 !text-xs font-mono ${
                  chartSignal.signalType === 'buy'
                    ? 'badge-green shadow-[0_0_16px_rgba(16,185,129,0.3)]'
                    : 'badge-red shadow-[0_0_16px_rgba(239,68,68,0.3)]'
                }`}
              >
                {chartSignal.signalType === 'buy' ? '▲ BUY' : '▼ SELL'} @ {parseFloat(chartSignal.entry).toFixed(2)}
              </span>
            )}
          </div>
        </div>

        {candlesSlice.length > 0 ? (
          <div className="space-y-4">
            {/* Main Candlestick Chart + Gold/Amber/Cyan Overlays */}
            <div className="h-[310px] sm:h-[350px] gcc-well p-3 sm:p-4 relative overflow-hidden">
              {/* Floating Signal Callout Badge inside canvas */}
              {chartSignal && (
                <div className="absolute top-3 left-3 z-20 pointer-events-none">
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold font-mono border backdrop-blur-md ${
                      chartSignal.signalType === 'buy'
                        ? 'bg-[#091124]/85 text-[#34D399] border-[#10B981]/60 shadow-[0_0_18px_rgba(16,185,129,0.28)]'
                        : 'bg-[#091124]/85 text-[#F87171] border-[#EF4444]/60 shadow-[0_0_18px_rgba(239,68,68,0.28)]'
                    }`}
                  >
                    <span>{chartSignal.signalType === 'buy' ? '▲ BUY' : '▼ SELL'}</span>
                    <span className="text-[#FFD700]">@ {parseFloat(chartSignal.entry).toFixed(2)}</span>
                  </div>
                </div>
              )}

              <svg
                viewBox="0 0 860 280"
                className="w-full h-full"
                preserveAspectRatio="none"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {(() => {
                  const n = candlesSlice.length;
                  const highs = candlesSlice.map((c) => Number(c.high));
                  const lows = candlesSlice.map((c) => Number(c.low));

                  const ma20 = prices.indicators?.ma20?.values || (Array.isArray(prices.indicators?.ma20) ? prices.indicators.ma20 : []);
                  const ma50 = prices.indicators?.ma50?.values || (Array.isArray(prices.indicators?.ma50) ? prices.indicators.ma50 : []);
                  const ma20Slice = ma20.slice(-n);
                  const ma50Slice = ma50.slice(-n);

                  const bb = prices.indicators?.bollingerBands;
                  const bbUpper = (Array.isArray(bb?.upper) ? bb.upper : []).slice(-n);
                  const bbLower = (Array.isArray(bb?.lower) ? bb.lower : []).slice(-n);

                  const allPrices = [
                    ...highs,
                    ...lows,
                    ...bbUpper.filter(Number.isFinite),
                    ...bbLower.filter(Number.isFinite),
                  ];
                  const minP = Math.min(...allPrices);
                  const maxP = Math.max(...allPrices);
                  const range = maxP - minP || 1;
                  const padTop = 18;
                  const padBottom = 18;
                  const plotLeft = 12;
                  const plotRight = 790;
                  const plotW = plotRight - plotLeft;
                  const plotH = 280 - padTop - padBottom;

                  const scaleY = (v) => padTop + plotH - ((v - minP) / range) * plotH;
                  const stepX = plotW / Math.max(n, 1);
                  const scaleX = (i) => plotLeft + stepX * i + stepX / 2;
                  const candleW = Math.max(Math.min(stepX * 0.62, 11), 3);

                  const buildPath = (arr) =>
                    arr
                      .map((v, i) => {
                        const x = scaleX(i + (n - arr.length));
                        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${scaleY(v).toFixed(1)}`;
                      })
                      .join(' ');

                  const bbUpperPath = bbUpper.length > 1 ? buildPath(bbUpper) : '';
                  const bbLowerPath = bbLower.length > 1 ? buildPath(bbLower) : '';
                  const bbAreaPath =
                    bbUpper.length > 1 && bbLower.length === bbUpper.length
                      ? `${bbUpperPath} ${bbLower
                          .slice()
                          .reverse()
                          .map((v, idx) => {
                            const origIdx = bbLower.length - 1 - idx;
                            const x = scaleX(origIdx + (n - bbLower.length));
                            return `L${x.toFixed(1)},${scaleY(v).toFixed(1)}`;
                          })
                          .join(' ')} Z`
                      : '';

                  const ma20Path = ma20Slice.length > 1 ? buildPath(ma20Slice) : '';
                  const ma50Path = ma50Slice.length > 1 ? buildPath(ma50Slice) : '';
                  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

                  return (
                    <>
                      <defs>
                        <linearGradient id="gccBbCyanFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.10" />
                          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.02" />
                        </linearGradient>
                        <filter id="gccMaGoldGlow" x="-10%" y="-20%" width="120%" height="140%">
                          <feGaussianBlur stdDeviation="1.6" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      {/* Horizontal Grid & Right Price Axis Labels */}
                      {gridTicks.map((pct) => {
                        const val = minP + range * pct;
                        const y = scaleY(val);
                        return (
                          <g key={pct}>
                            <line
                              x1={plotLeft}
                              y1={y}
                              x2={plotRight}
                              y2={y}
                              stroke="rgba(212, 175, 55, 0.12)"
                              strokeWidth="0.7"
                              strokeDasharray="3 4"
                            />
                            <text
                              x={plotRight + 8}
                              y={y + 3.5}
                              fill="#94A3B8"
                              fontSize="10"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {val.toFixed(2)}
                            </text>
                          </g>
                        );
                      })}

                      {/* Bollinger Bands Channel (Cyan) */}
                      {bbAreaPath && <path d={bbAreaPath} fill="url(#gccBbCyanFill)" />}
                      {bbUpperPath && (
                        <path
                          d={bbUpperPath}
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="1.15"
                          strokeDasharray="4 3"
                          opacity="0.75"
                        />
                      )}
                      {bbLowerPath && (
                        <path
                          d={bbLowerPath}
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="1.15"
                          strokeDasharray="4 3"
                          opacity="0.75"
                        />
                      )}

                      {/* Signal Entry Reference Line */}
                      {chartSignal &&
                        Number(chartSignal.entry) >= minP &&
                        Number(chartSignal.entry) <= maxP && (
                          <line
                            x1={plotLeft}
                            y1={scaleY(Number(chartSignal.entry))}
                            x2={plotRight}
                            y2={scaleY(Number(chartSignal.entry))}
                            stroke={chartSignal.signalType === 'buy' ? '#10B981' : '#EF4444'}
                            strokeWidth="1"
                            strokeDasharray="5 4"
                            opacity="0.65"
                          />
                        )}

                      {/* Polished OHLC Candlesticks */}
                      {candlesSlice.map((c, i) => {
                        const open = Number(c.open);
                        const close = Number(c.close);
                        const high = Number(c.high);
                        const low = Number(c.low);
                        const isBull = close >= open;
                        const x = scaleX(i);
                        const yOpen = scaleY(open);
                        const yClose = scaleY(close);
                        const yHigh = scaleY(high);
                        const yLow = scaleY(low);
                        const bodyY = Math.min(yOpen, yClose);
                        const bodyH = Math.max(Math.abs(yClose - yOpen), 1.6);
                        const isHovered = hoveredIdx === i;

                        return (
                          <g key={i} onMouseEnter={() => setHoveredIdx(i)}>
                            {isHovered && (
                              <line
                                x1={x}
                                y1={padTop}
                                x2={x}
                                y2={280 - padBottom}
                                stroke="rgba(255, 215, 0, 0.35)"
                                strokeWidth="1"
                                strokeDasharray="2 3"
                              />
                            )}
                            {/* High-Low Wick */}
                            <line
                              x1={x}
                              y1={yHigh}
                              x2={x}
                              y2={yLow}
                              stroke={isBull ? '#10B981' : '#EF4444'}
                              strokeWidth={isHovered ? '1.8' : '1.25'}
                            />
                            {/* Candle Body */}
                            <rect
                              x={x - candleW / 2}
                              y={bodyY}
                              width={candleW}
                              height={bodyH}
                              rx="1"
                              fill={isBull ? '#10B981' : '#EF4444'}
                              stroke={isHovered ? '#FFD700' : isBull ? '#34D399' : '#F87171'}
                              strokeWidth={isHovered ? '1.2' : '0.5'}
                              fillOpacity={isBull ? '0.9' : '0.88'}
                            />
                            {/* Invisible wide hover target */}
                            <rect
                              x={x - stepX / 2}
                              y={padTop}
                              width={stepX}
                              height={plotH}
                              fill="transparent"
                              style={{ cursor: 'crosshair' }}
                            />
                          </g>
                        );
                      })}

                      {/* MA50 (Amber) & MA20 (Glowing Gold) Overlays */}
                      {ma50Path && (
                        <path d={ma50Path} fill="none" stroke="#F59E0B" strokeWidth="1.75" opacity="0.9" />
                      )}
                      {ma20Path && (
                        <path
                          d={ma20Path}
                          fill="none"
                          stroke="#FFD700"
                          strokeWidth="2"
                          filter="url(#gccMaGoldGlow)"
                        />
                      )}
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* Trading Volume Bars Sub-Panel */}
            <div className="gcc-well p-3">
              <div className="flex items-center justify-between mb-1.5 px-1">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E5B83B]">
                  Trading Volume
                </span>
                <span className="text-[10px] font-mono text-[#94A3B8]">
                  {hoveredCandle?.volume != null
                    ? `Vol: ${Number(hoveredCandle.volume).toLocaleString()}`
                    : `${candlesSlice.length} bars`}
                </span>
              </div>
              <div className="h-16">
                <svg viewBox="0 0 860 64" className="w-full h-full" preserveAspectRatio="none">
                  {(() => {
                    const maxV = Math.max(...candlesSlice.map((c) => Number(c.volume) || 1));
                    const stepX = 778 / Math.max(candlesSlice.length, 1);
                    return candlesSlice.map((c, i) => {
                      const x = 12 + i * stepX;
                      const h = ((Number(c.volume) || 0) / (maxV || 1)) * 54;
                      const isUp = Number(c.close) >= Number(c.open);
                      return (
                        <rect
                          key={i}
                          x={x}
                          y={60 - h}
                          width={Math.max(stepX * 0.68, 2.5)}
                          height={Math.max(h, 2)}
                          fill={isUp ? 'rgba(16, 185, 129, 0.62)' : 'rgba(239, 68, 68, 0.62)'}
                          stroke={hoveredIdx === i ? '#FFD700' : 'none'}
                          strokeWidth="0.8"
                          rx="1"
                        />
                      );
                    });
                  })()}
                </svg>
              </div>
            </div>

            {/* Dual Indicator Sub-Panels: RSI (14) & ATR (14) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* RSI Sub-Panel */}
              <div className="gcc-well p-3">
                <div className="flex items-center justify-between mb-1.5 px-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#38BDF8]">
                    RSI (14) Momentum
                  </span>
                  <span className="text-xs font-extrabold font-mono text-white tabular-nums">
                    {rsiCurrent != null ? Number(rsiCurrent).toFixed(1) : '—'}
                  </span>
                </div>
                <div className="h-20">
                  {(() => {
                    const rsiVals = (
                      prices?.indicators?.rsi?.values ||
                      (Array.isArray(prices?.indicators?.rsi) ? prices.indicators.rsi : [])
                    ).slice(-candlesSlice.length);
                    if (rsiVals.length < 2) {
                      return (
                        <div className="h-full flex items-center justify-center text-xs text-[#94A3B8]">
                          Calculating RSI...
                        </div>
                      );
                    }
                    const d = rsiVals
                      .map(
                        (v, i) =>
                          `${i === 0 ? 'M' : 'L'}${((i / (rsiVals.length - 1)) * 380 + 10).toFixed(1)},${(
                            72 -
                            (Number(v) / 100) * 64
                          ).toFixed(1)}`
                      )
                      .join(' ');
                    return (
                      <svg viewBox="0 0 400 80" className="w-full h-full" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="gccRsiArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.24" />
                            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <line x1="10" y1={72 - 0.7 * 64} x2="390" y2={72 - 0.7 * 64} stroke="#EF4444" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.55" />
                        <line x1="10" y1={72 - 0.5 * 64} x2="390" y2={72 - 0.5 * 64} stroke="#94A3B8" strokeWidth="0.5" strokeDasharray="2 4" opacity="0.35" />
                        <line x1="10" y1={72 - 0.3 * 64} x2="390" y2={72 - 0.3 * 64} stroke="#10B981" strokeWidth="0.7" strokeDasharray="3 3" opacity="0.55" />
                        <path d={`${d} L390,74 L10,74 Z`} fill="url(#gccRsiArea)" />
                        <path d={d} fill="none" stroke="#38BDF8" strokeWidth="1.8" />
                      </svg>
                    );
                  })()}
                </div>
              </div>

              {/* ATR Sub-Panel */}
              <div className="gcc-well p-3">
                <div className="flex items-center justify-between mb-1.5 px-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#E5B83B]">
                    ATR (14) Volatility
                  </span>
                  <span className="text-xs font-extrabold font-mono text-[#FFD700] tabular-nums">
                    {atrCurrent != null ? Number(atrCurrent).toFixed(2) : '—'}
                  </span>
                </div>
                <div className="h-20">
                  {atrSeries.length >= 2 ? (
                    (() => {
                      const minA = Math.min(...atrSeries);
                      const maxA = Math.max(...atrSeries);
                      const rA = maxA - minA || 1;
                      const d = atrSeries
                        .map(
                          (v, i) =>
                            `${i === 0 ? 'M' : 'L'}${((i / (atrSeries.length - 1)) * 380 + 10).toFixed(1)},${(
                              70 -
                              ((v - minA) / rA) * 58
                            ).toFixed(1)}`
                        )
                        .join(' ');
                      return (
                        <svg viewBox="0 0 400 80" className="w-full h-full" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="gccAtrGoldArea" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.32" />
                              <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <line x1="10" y1="40" x2="390" y2="40" stroke="rgba(212,175,55,0.16)" strokeWidth="0.6" strokeDasharray="3 4" />
                          <path d={`${d} L390,74 L10,74 Z`} fill="url(#gccAtrGoldArea)" />
                          <path d={d} fill="none" stroke="#D4AF37" strokeWidth="1.9" />
                        </svg>
                      );
                    })()
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-[#94A3B8]">
                      Calculating ATR...
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64 gcc-well text-[#94A3B8]">
            <p>Loading market candles for {selectedPair}...</p>
          </div>
        )}
      </div>

      {/* Active Signals */}
      <div className="gold-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-extrabold text-white uppercase tracking-wider flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700] animate-pulse" />
            Active Signals
          </h3>
          <StatusBadge variant="gold">{signals.length} Active</StatusBadge>
        </div>

        {signals.length === 0 ? (
          <div className="text-center py-12 text-[#94A3B8]">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-bold text-white">No active signals</p>
            <p className="text-sm mt-1">
              The scanner is monitoring {selectedPair}. Signals appear automatically when strategy criteria align.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {signals.map((signal, idx) => (
              <div
                key={signal.id || idx}
                className={`p-4 rounded-[12px] border transition-all hover:scale-[1.005] ${
                  signal.signalType === 'buy'
                    ? 'bg-[#10B981]/[0.07] border-[#10B981]/35 hover:border-[#10B981]/70'
                    : 'bg-[#EF4444]/[0.07] border-[#EF4444]/35 hover:border-[#EF4444]/70'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black ${
                        signal.signalType === 'buy'
                          ? 'bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/40'
                          : 'bg-[#EF4444]/20 text-[#F87171] border border-[#EF4444]/40'
                      }`}
                    >
                      {signal.signalType === 'buy' ? '▲' : '▼'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-lg font-extrabold uppercase ${
                            signal.signalType === 'buy' ? 'text-[#34D399]' : 'text-[#F87171]'
                          }`}
                        >
                          {signal.signalType}
                        </span>
                        <span className="badge badge-gold !text-[10px]">
                          {signal.timeframe || activeTimeframe}
                        </span>
                        {signal.pattern && (
                          <span className="badge badge-cobalt !text-[10px]">{signal.pattern}</span>
                        )}
                      </div>
                      <p className="text-xs text-[#94A3B8] font-mono mt-1">
                        {new Date(signal.createdAt || signal.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 text-center flex-shrink-0">
                    <div>
                      <p className="metric-label !text-[10px]">Entry</p>
                      <p className="text-sm font-extrabold text-white font-mono tabular-nums">
                        {parseFloat(signal.entry).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#F87171] font-bold uppercase tracking-wider">SL</p>
                      <p className="text-sm font-extrabold text-[#F87171] font-mono tabular-nums">
                        {parseFloat(signal.stopLoss).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#34D399] font-bold uppercase tracking-wider">TP1</p>
                      <p className="text-sm font-extrabold text-[#34D399] font-mono tabular-nums">
                        {parseFloat(signal.takeProfit).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="metric-label !text-[10px]">Conf</p>
                      <p className="text-sm font-extrabold text-[#FFD700] font-mono tabular-nums">
                        {parseFloat(signal.confidence).toFixed(0)}%
                      </p>
                    </div>
                  </div>
                </div>

                {(signal.takeProfit2 || signal.takeProfit3) && (
                  <div className="mt-4 pt-3 border-t border-[#D4AF37]/15">
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-center">
                      {signal.takeProfit2 && (
                        <div>
                          <p className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-bold">TP2</p>
                          <p className="text-sm font-bold text-[#34D399] font-mono tabular-nums">
                            {parseFloat(signal.takeProfit2).toFixed(2)}
                          </p>
                        </div>
                      )}
                      {signal.takeProfit3 && (
                        <div>
                          <p className="text-[10px] text-[#94A3B8] uppercase tracking-wider font-bold">TP3</p>
                          <p className="text-sm font-bold text-[#34D399] font-mono tabular-nums">
                            {parseFloat(signal.takeProfit3).toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GoldScanner;
