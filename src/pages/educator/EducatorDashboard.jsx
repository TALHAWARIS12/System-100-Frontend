import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { ChartBarIcon, SignalIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import SignalBroadcast from '../../components/SignalBroadcast';
import GoldSparkline from '../../components/GoldSparkline';

const EducatorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentTrades, setRecentTrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tradesRes, statsRes] = await Promise.all([
        api.get('/trades/educator/mine?limit=5'),
        api.get('/trades/stats')
      ]);

      setRecentTrades(tradesRes.data.trades);
      setStats(statsRes.data.stats);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 slide-in">
      <div className="pb-5 border-b border-[#D4AF37]/20">
        <p className="metric-label mb-1">Educator Command</p>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Educator Dashboard</h1>
        <p className="text-[#94A3B8] text-sm mt-1">Manage published trade signals, performance, and real-time broadcasts</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="stat-card">
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="metric-label mb-2">Active Trades</p>
              <p className="text-3xl font-extrabold text-white metric-value">{stats?.activeTrades || 0}</p>
            </div>
            <SignalIcon className="w-8 h-8 text-[#10B981]" />
          </div>
          <div className="mt-3 relative z-10">
            <GoldSparkline data={[5, 8, 7, 11, 13, 15, 18]} width={96} height={28} />
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="metric-label mb-2">Total Trades</p>
              <p className="text-3xl font-extrabold text-white metric-value">{stats?.totalTrades || 0}</p>
            </div>
            <ChartBarIcon className="w-8 h-8 text-[#FFD700]" />
          </div>
          <div className="mt-3 relative z-10">
            <GoldSparkline data={[14, 19, 25, 30, 38, 45, 52]} width={96} height={28} />
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="metric-label mb-2">Win Rate</p>
              <p className="text-3xl font-extrabold text-[#FFD700] metric-value">{stats?.winRate || 0}%</p>
            </div>
            <CheckCircleIcon className="w-8 h-8 text-[#E5B83B]" />
          </div>
          <div className="mt-3 relative z-10">
            <GoldSparkline data={[60, 62, 65, 64, 68, 72, 75]} width={96} height={28} />
          </div>
        </div>
      </div>

      {/* Recent Trades */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="metric-label mb-1">Latest Calls</p>
            <h2 className="text-xl font-extrabold text-white">Recent Trades</h2>
          </div>
          <Link to="/educator/trades" className="text-xs font-bold uppercase tracking-wider text-[#E5B83B] hover:text-[#FFD700]">
            View All →
          </Link>
        </div>

        {recentTrades.length === 0 ? (
          <div className="text-center py-8">
            <SignalIcon className="w-12 h-12 text-[#E5B83B] mx-auto mb-3 opacity-80" />
            <p className="text-[#94A3B8]">No trades published yet</p>
            <Link to="/educator/trades" className="btn btn-gold mt-4">
              Create Your First Trade
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTrades.map((trade) => (
              <div key={trade.id} className="p-4 gcc-well flex items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <span className={`badge ${trade.direction === 'buy' ? 'badge-green' : 'badge-red'}`}>
                    {trade.direction.toUpperCase()}
                  </span>
                  <div>
                    <p className="font-extrabold text-white">{trade.asset}</p>
                    <p className="text-xs text-[#94A3B8] font-mono">
                      Entry: {parseFloat(trade.entry).toFixed(5)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${
                    trade.status === 'active' ? 'badge-green' :
                    trade.status === 'closed' ? 'badge-cobalt' : 'badge-red'
                  }`}>
                    {trade.status}
                  </span>
                  {trade.result && trade.result !== 'pending' && (
                    <span className={`badge ${
                      trade.result === 'win' ? 'badge-green' :
                      trade.result === 'loss' ? 'badge-red' : 'badge-gold'
                    }`}>
                      {trade.result}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/educator/trades" className="card card-interactive p-6 group">
          <SignalIcon className="w-10 h-10 text-[#FFD700] mb-4" />
          <h3 className="text-lg font-extrabold text-white group-hover:text-[#FFD700] mb-1">Manage Trades</h3>
          <p className="text-sm text-[#94A3B8]">Create, edit, and close your active trade signals</p>
        </Link>

        <Link to="/trades" className="card card-interactive p-6 group">
          <ChartBarIcon className="w-10 h-10 text-[#10B981] mb-4" />
          <h3 className="text-lg font-extrabold text-white group-hover:text-[#FFD700] mb-1">View All Signals</h3>
          <p className="text-sm text-[#94A3B8]">Inspect all published trade signals across the desk</p>
        </Link>
      </div>

      {/* Signal Broadcast Section */}
      <SignalBroadcast />
    </div>
  );
};

export default EducatorDashboard;
