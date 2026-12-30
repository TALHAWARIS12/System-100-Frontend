import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import CurrencyStrengthMeter from '../components/CurrencyStrengthMeter';
import EconomicCalendar from '../components/EconomicCalendar';
import MarketWatchlistRow from '../components/MarketWatchlistRow';
import TradingViewForex, { TradingViewCalendar } from '../components/TradingViewForex';
import {
  ChartBarIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ArrowPathIcon,
  BellAlertIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const MarketData = () => {
  const navigate = useNavigate();
  const [currencyStrength, setCurrencyStrength] = useState(null);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPair, setSelectedPair] = useState('EURUSD');
  const [refreshing, setRefreshing] = useState(false);

  const majorPairs = [
    { symbol: 'EURUSD', name: 'EUR/USD' },
    { symbol: 'GBPUSD', name: 'GBP/USD' },
    { symbol: 'USDJPY', name: 'USD/JPY' },
    { symbol: 'AUDUSD', name: 'AUD/USD' },
    { symbol: 'USDCAD', name: 'USD/CAD' },
    { symbol: 'USDCHF', name: 'USD/CHF' },
    { symbol: 'NZDUSD', name: 'NZD/USD' },
    { symbol: 'EURGBP', name: 'EUR/GBP' }
  ];

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      if (!document.hidden) fetchData();
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [strengthRes, calendarRes] = await Promise.all([
        api.get('/market-data/currency-strength').catch(() => ({ data: { data: null } })),
        api.get('/market-data/calendar').catch(() => ({ data: { events: [] } }))
      ]);

      setCurrencyStrength(strengthRes.data.data);
      setCalendarEvents(calendarRes.data.events || []);
    } catch (error) {
      console.error('Error fetching market data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleTickerSelect = (symbol) => {
    if (symbol === 'XAUUSD') {
      navigate('/gold-scanner');
      return;
    }
    setSelectedPair(symbol);
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: ChartBarIcon },
    { id: 'strength', name: 'Currency Strength', icon: CurrencyDollarIcon },
    { id: 'calendar', name: 'Economic Calendar', icon: CalendarIcon },
    { id: 'charts', name: 'Charts', icon: ChartBarIcon }
  ];

  const highImpactEvents = calendarEvents.filter((e) => (e.impact || '').toLowerCase() === 'high');

  return (
    <div className="space-y-6 slide-in">
      {/* Upper Real-Time Ticker Row Matching Dashboard */}
      <MarketWatchlistRow showHeader={false} onSelectSymbol={handleTickerSelect} />

      {/* Market Analysis Header & Tab Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">Global Macro Feed</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Market Analysis</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Forex Factory calendar, live TradingView charts &amp; Currency Strength Meter
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="tab-group">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`tab-pill ${activeTab === tab.id ? 'tab-pill-active' : ''}`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.name}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn btn-gold-secondary !py-2.5 !px-4 text-xs flex items-center gap-2"
          >
            <ArrowPathIcon className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Glowing Metallic Gold Currency Strength Meter */}
          <CurrencyStrengthMeter data={currencyStrength} loading={loading} />

          {/* High Impact Events Today (Red / Gold Alert Cards) */}
          <div className="gold-card p-6 flex flex-col">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <p className="metric-label mb-1">Volatility Alert Desk</p>
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <BellAlertIcon className="w-5 h-5 text-[#EF4444]" />
                  <span>High Impact Events Today</span>
                </h2>
              </div>
              <span className="badge badge-red">
                <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444] animate-pulse" />
                {highImpactEvents.length} High Risk
              </span>
            </div>

            {loading ? (
              <div className="animate-pulse space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-20 bg-[#091124]/60 rounded-xl" />
                ))}
              </div>
            ) : highImpactEvents.length > 0 ? (
              <div className="space-y-3 flex-1">
                {highImpactEvents.slice(0, 6).map((event, index) => (
                  <div
                    key={event.id || index}
                    className="relative pl-4 pr-4 py-3.5 rounded-[12px] bg-[#091124]/70 border border-[#EF4444]/35 hover:border-[#D4AF37]/60 hover:bg-[#13224B]/80 transition-all overflow-hidden"
                  >
                    {/* Red-to-Gold Left Alert Bar */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#EF4444] via-[#D4AF37] to-[#EF4444]" />

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center flex-wrap gap-2 mb-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#EF4444] shadow-[0_0_8px_#EF4444] flex-shrink-0" />
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#EF4444]/18 text-[#F87171] border border-[#EF4444]/40">
                            {event.currency || 'USD'}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D4AF37]/12 text-[#FFD700] border border-[#D4AF37]/35">
                            HIGH IMPACT
                          </span>
                        </div>
                        <p className="text-sm font-bold text-white leading-snug">
                          {event.title}
                        </p>
                        {(event.forecast || event.previous) && (
                          <div className="flex items-center gap-4 mt-1.5 text-[11px] font-mono text-[#94A3B8]">
                            {event.forecast && (
                              <span>
                                Forecast: <strong className="text-[#FFD700]">{event.forecast}</strong>
                              </span>
                            )}
                            {event.previous && (
                              <span>
                                Prev: <strong className="text-[#E2E8F0]">{event.previous}</strong>
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-xs font-mono font-bold text-[#FFD700] flex-shrink-0">
                        <ClockIcon className="w-3.5 h-3.5 text-[#E5B83B]" />
                        <span>{event.time || 'TBD'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-10 text-center gcc-well">
                <BellAlertIcon className="w-10 h-10 text-[#E5B83B] mb-2 opacity-80" />
                <p className="text-sm font-bold text-white">No High Impact Events Scheduled Today</p>
                <p className="text-xs text-[#94A3B8] mt-1">
                  Switch to the Economic Calendar tab to inspect upcoming macro releases.
                </p>
              </div>
            )}
          </div>

          {/* Quick Chart */}
          <div className="lg:col-span-2">
            <div className="gold-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <p className="metric-label mb-1">Interactive Feed</p>
                  <h2 className="text-xl font-extrabold text-white">Quick Chart</h2>
                </div>
                <select
                  value={selectedPair}
                  onChange={(e) => setSelectedPair(e.target.value)}
                  className="input !w-auto !py-2 !px-3.5 text-sm font-semibold"
                >
                  {majorPairs.map((pair) => (
                    <option key={pair.symbol} value={pair.symbol}>
                      {pair.name}
                    </option>
                  ))}
                </select>
              </div>
              <TradingViewForex symbol={selectedPair} height={420} />
            </div>
          </div>
        </div>
      )}

      {/* CURRENCY STRENGTH TAB */}
      {activeTab === 'strength' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <CurrencyStrengthMeter data={currencyStrength} loading={loading} />
          </div>

          <div className="gold-card p-6">
            <p className="metric-label mb-1">Desk Playbook</p>
            <h3 className="text-lg font-extrabold text-white mb-4">Trading Tips</h3>
            <div className="space-y-4 text-sm text-[#94A3B8]">
              <div className="p-4 gcc-well border-[#10B981]/30">
                <p className="font-bold text-[#34D399] mb-1">Strong vs Weak</p>
                <p>Pair the strongest gold-bar leader against the weakest currency for highest probability momentum setups.</p>
              </div>
              <div className="p-4 gcc-well border-[#D4AF37]/30">
                <p className="font-bold text-[#FFD700] mb-1">Divergence</p>
                <p>Monitor strength divergence across correlated pairs during London and New York overlaps.</p>
              </div>
              <div className="p-4 gcc-well border-[#1B3D8A]/60">
                <p className="font-bold text-[#93C5FD] mb-1">Confirmation</p>
                <p>Combine the Currency Strength Meter with Freedom Strategy &amp; Scanner signals for execution discipline.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ECONOMIC CALENDAR TAB */}
      {activeTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <EconomicCalendar events={calendarEvents} loading={loading} />

          <div className="gold-card p-6">
            <p className="metric-label mb-1">Live Widget</p>
            <h2 className="text-xl font-extrabold text-white mb-4">TradingView Calendar</h2>
            <TradingViewCalendar height={520} />
          </div>
        </div>
      )}

      {/* CHARTS TAB */}
      {activeTab === 'charts' && (
        <div className="gold-card p-6">
          <div className="flex flex-wrap gap-2 mb-5">
            {majorPairs.map((pair) => (
              <button
                key={pair.symbol}
                type="button"
                onClick={() => setSelectedPair(pair.symbol)}
                className={`tab-pill ${
                  selectedPair === pair.symbol
                    ? 'tab-pill-active'
                    : 'bg-[#091124]/60 border-[#D4AF37]/15'
                }`}
              >
                {pair.name}
              </button>
            ))}
          </div>
          <TradingViewForex symbol={selectedPair} height={600} />
        </div>
      )}
    </div>
  );
};

export default MarketData;
