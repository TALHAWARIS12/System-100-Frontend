import React, { useEffect, useState } from 'react';
import useAuthStore from '../store/authStore';
import api from '../utils/api';
import { toast } from 'react-hot-toast';
import { MagnifyingGlassIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import TradingViewChart from '../components/TradingViewChart';
import StatusBadge from '../components/StatusBadge';

const Scanner = () => {
  const { fetchUser } = useAuthStore();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSignal, setSelectedSignal] = useState(null);
  const [filters, setFilters] = useState({
    pair: '',
    timeframe: ''
  });

  useEffect(() => {
    fetchUser();
    fetchResults();

    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchResults();
      }
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const fetchResults = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.pair) params.append('pair', filters.pair);
      if (filters.timeframe) params.append('timeframe', filters.timeframe);

      const response = await api.get(`/scanner/results?${params.toString()}`);
      setResults(response.data.results);

      if (loading) {
        toast.success(`${response.data.results.length} signals loaded`);
      }
    } catch (error) {
      if (loading) {
        toast.error('Failed to fetch scanner results');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = () => {
    setLoading(true);
    fetchResults();
  };

  return (
    <div className="space-y-6 slide-in">
      <div className="flex items-center justify-between flex-wrap gap-4 pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">Algorithmic Engine</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Market Scanner
            </h1>
            <StatusBadge variant="live">LIVE SCANNING</StatusBadge>
          </div>
          <p className="text-[#94A3B8] text-sm mt-1">
            Real-time trading signals powered by multi-timeframe technical analysis
          </p>
        </div>
        <button
          onClick={() => { setLoading(true); fetchResults(); }}
          className="btn btn-gold pulse-glow px-6"
        >
          {loading ? 'Scanning...' : 'Refresh Now'}
        </button>
      </div>

      {/* Filters */}
      <div className="card p-6">
        <h2 className="metric-label mb-4">Signal Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-2">Pair</label>
            <input
              type="text"
              name="pair"
              value={filters.pair}
              onChange={handleFilterChange}
              placeholder="e.g., BTCUSD, XAUUSD"
              className="input"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#94A3B8] uppercase tracking-wider mb-2">Timeframe</label>
            <select
              name="timeframe"
              value={filters.timeframe}
              onChange={handleFilterChange}
              className="input"
            >
              <option value="">All Timeframes</option>
              <option value="15m">15 Minutes (15m)</option>
              <option value="1h">1 Hour (1h)</option>
              <option value="4h">4 Hours (4h)</option>
              <option value="1d">1 Day (Daily)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button onClick={handleSearch} className="btn btn-gold w-full">
              <MagnifyingGlassIcon className="w-5 h-5 mr-2 inline" />
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="card p-12 text-center">
          <div className="w-14 h-14 border-4 border-[#D4AF37]/25 border-t-[#FFD700] rounded-full animate-spin mx-auto" />
          <p className="mt-5 text-[#E5B83B] text-xs font-bold uppercase tracking-[0.16em]">Scanning Markets...</p>
        </div>
      ) : results.length === 0 ? (
        <div className="card p-12 text-center">
          <MagnifyingGlassIcon className="w-16 h-16 text-[#E5B83B] mx-auto mb-4 opacity-80" />
          <h3 className="text-xl font-extrabold text-white mb-2 uppercase tracking-wide">No Signals Found</h3>
          <p className="text-[#94A3B8] text-sm">Try adjusting your filters or check back shortly</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Chart View */}
          {selectedSignal && (
            <div className="xl:col-span-2 gold-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-extrabold text-white flex items-center uppercase tracking-wider">
                  <ChartBarIcon className="w-5 h-5 mr-2 text-[#FFD700]" />
                  {selectedSignal.pair} Chart
                </h3>
                <button
                  onClick={() => setSelectedSignal(null)}
                  className="btn btn-ghost !py-1.5 !px-3 text-xs"
                >
                  Close Chart
                </button>
              </div>
              <TradingViewChart
                symbol={selectedSignal.pair}
                interval={selectedSignal.timeframe === '1d' ? 'D' : selectedSignal.timeframe === '4h' ? '240' : '60'}
                height={600}
              />
            </div>
          )}

          {/* Signals List */}
          <div className={selectedSignal ? 'xl:col-span-1' : 'xl:col-span-3'}>
            <div className={`grid grid-cols-1 ${selectedSignal ? '' : 'md:grid-cols-2'} gap-5`}>
              {results.map((result, index) => (
                <div
                  key={result.id}
                  className="group stat-card cursor-pointer slide-in"
                  style={{ animationDelay: `${Math.min(index, 8) * 0.05}s` }}
                  onClick={() => setSelectedSignal(result)}
                >
                  <div className="flex items-start justify-between mb-4 relative z-10">
                    <div>
                      <h3 className="text-2xl font-extrabold text-white mb-1 group-hover:text-[#FFD700] transition-colors">
                        {result.pair}
                      </h3>
                      <span className="badge badge-gold !px-2.5 !py-0.5 !text-[10px]">
                        {result.timeframe}
                      </span>
                    </div>
                    <div className={`flex items-center px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                      result.signalType === 'buy'
                        ? 'badge-green'
                        : 'badge-red'
                    }`}>
                      {result.signalType === 'buy' ? (
                        <ArrowTrendingUpIcon className="w-4 h-4 mr-1.5" />
                      ) : (
                        <ArrowTrendingDownIcon className="w-4 h-4 mr-1.5" />
                      )}
                      {result.signalType.toUpperCase()}
                    </div>
                  </div>

                  <div className="space-y-3 relative z-10">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="gcc-well p-3">
                        <p className="metric-label !text-[10px] mb-1">Entry</p>
                        <p className="text-lg font-extrabold text-white font-mono tabular-nums">
                          {parseFloat(result.entry).toFixed(2)}
                        </p>
                      </div>
                      <div className="gcc-well p-3 border-[#EF4444]/25">
                        <p className="text-[10px] text-[#F87171] mb-1 font-bold uppercase tracking-wider">Stop Loss</p>
                        <p className="text-lg font-extrabold text-[#F87171] font-mono tabular-nums">
                          {parseFloat(result.stopLoss).toFixed(2)}
                        </p>
                      </div>
                      <div className="gcc-well p-3 border-[#10B981]/25">
                        <p className="text-[10px] text-[#34D399] mb-1 font-bold uppercase tracking-wider">TP 1</p>
                        <p className="text-lg font-extrabold text-[#34D399] font-mono tabular-nums">
                          {parseFloat(result.takeProfit).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {(result.takeProfit2 || result.takeProfit3) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {result.takeProfit2 && (
                          <div className="gcc-well p-3 border-[#10B981]/20">
                            <p className="text-[10px] text-[#34D399] mb-1 font-bold uppercase tracking-wider">TP 2</p>
                            <p className="text-base font-extrabold text-[#34D399] font-mono tabular-nums">
                              {parseFloat(result.takeProfit2).toFixed(2)}
                            </p>
                          </div>
                        )}
                        {result.takeProfit3 && (
                          <div className="gcc-well p-3 border-[#10B981]/20">
                            <p className="text-[10px] text-[#34D399] mb-1 font-bold uppercase tracking-wider">TP 3</p>
                            <p className="text-base font-extrabold text-[#34D399] font-mono tabular-nums">
                              {parseFloat(result.takeProfit3).toFixed(2)}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#D4AF37]/15">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[#94A3B8] font-medium">
                          Strategy: <span className="text-[#E5B83B] font-bold">{result.strategyName}</span>
                        </span>
                        {result.pattern && (
                          <span className="badge badge-cobalt !text-[10px]">Pattern: {result.pattern}</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        {result.confidence ? (
                          <span className="text-xs text-[#FFD700] font-bold">
                            Confidence: {result.confidence}%
                          </span>
                        ) : <span />}
                        <span className="text-xs text-[#94A3B8] font-mono">
                          {format(new Date(result.createdAt), 'MMM dd, yyyy HH:mm')}
                        </span>
                      </div>
                    </div>

                    <button className="w-full btn btn-gold-secondary mt-2 !py-2.5 text-xs">
                      <ChartBarIcon className="w-4 h-4 mr-2" />
                      View Chart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scanner;
