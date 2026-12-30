import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { UsersIcon, ChartBarIcon, SignalIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';
import GoldSparkline from '../../components/GoldSparkline';
import StatusBadge from '../../components/StatusBadge';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: {},
    scanner: {},
    trades: {}
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersRes, scannerRes, tradesRes] = await Promise.all([
        api.get('/users/stats'),
        api.get('/scanner/stats'),
        api.get('/trades/stats')
      ]);

      setStats({
        users: usersRes.data.stats || {},
        scanner: scannerRes.data.stats || {},
        trades: tradesRes.data.stats || {}
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const triggerScanner = async () => {
    try {
      await api.post('/scanner/run');
      alert('Scanner triggered successfully');
    } catch (error) {
      alert('Failed to trigger scanner');
    }
  };

  const fmt = (v) => Number(v || 0).toLocaleString('en-US');

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">System Oversight</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Dashboard</h1>
          <p className="text-[#94A3B8] text-sm mt-1">Platform telemetry, user subscriptions, and scanner controls</p>
        </div>
        <StatusBadge variant="live-gold">LIVE PLATFORM</StatusBadge>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="stat-card">
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="metric-label mb-2">Total Users</p>
              <p className="text-3xl font-extrabold text-white metric-value">{fmt(stats.users.totalUsers)}</p>
            </div>
            <UsersIcon className="w-8 h-8 text-[#FFD700]" />
          </div>
          <div className="mt-3 relative z-10">
            <GoldSparkline data={[12, 16, 19, 23, 28, 34, 41]} width={96} height={28} />
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="metric-label mb-2">Active Subscriptions</p>
              <p className="text-3xl font-extrabold text-[#34D399] metric-value">{fmt(stats.users.activeSubscriptions)}</p>
            </div>
            <CurrencyDollarIcon className="w-8 h-8 text-[#10B981]" />
          </div>
          <div className="mt-3 relative z-10">
            <GoldSparkline data={[8, 11, 13, 17, 19, 24, 29]} width={96} height={28} />
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="metric-label mb-2">Active Signals</p>
              <p className="text-3xl font-extrabold text-white metric-value">{fmt(stats.scanner.totalSignals)}</p>
            </div>
            <ChartBarIcon className="w-8 h-8 text-[#E5B83B]" />
          </div>
          <div className="mt-3 relative z-10">
            <GoldSparkline data={[35, 42, 48, 46, 58, 63, 72]} width={96} height={28} />
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="metric-label mb-2">Total Trades</p>
              <p className="text-3xl font-extrabold text-white metric-value">{fmt(stats.trades.totalTrades)}</p>
            </div>
            <SignalIcon className="w-8 h-8 text-[#60A5FA]" />
          </div>
          <div className="mt-3 relative z-10">
            <GoldSparkline data={[20, 27, 32, 39, 44, 51, 59]} width={96} height={28} />
          </div>
        </div>
      </div>

      {/* User & Trade Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <p className="metric-label mb-1">Membership</p>
          <h2 className="text-xl font-extrabold text-white mb-4">User Breakdown</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 gcc-well">
              <span className="text-[#E2E8F0] font-medium">Clients</span>
              <span className="font-extrabold text-white font-mono">{fmt(stats.users.clients)}</span>
            </div>
            <div className="flex items-center justify-between p-3.5 gcc-well">
              <span className="text-[#E2E8F0] font-medium">Educators</span>
              <span className="font-extrabold text-white font-mono">{fmt(stats.users.educators)}</span>
            </div>
            <div className="flex items-center justify-between p-3.5 gcc-well border-[#10B981]/25">
              <span className="text-[#E2E8F0] font-medium">Active Subscriptions</span>
              <span className="font-extrabold text-[#34D399] font-mono">{fmt(stats.users.activeSubscriptions)}</span>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <p className="metric-label mb-1">Desk Execution</p>
          <h2 className="text-xl font-extrabold text-white mb-4">Trade Statistics</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 gcc-well">
              <span className="text-[#E2E8F0] font-medium">Active Trades</span>
              <span className="font-extrabold text-white font-mono">{fmt(stats.trades.activeTrades)}</span>
            </div>
            <div className="flex items-center justify-between p-3.5 gcc-well">
              <span className="text-[#E2E8F0] font-medium">Closed Trades</span>
              <span className="font-extrabold text-white font-mono">{fmt(stats.trades.closedTrades)}</span>
            </div>
            <div className="flex items-center justify-between p-3.5 gcc-well border-[#D4AF37]/30">
              <span className="text-[#E2E8F0] font-medium">Win Rate</span>
              <span className="font-extrabold text-[#FFD700] font-mono">{stats.trades.winRate || 0}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card p-6">
        <p className="metric-label mb-1">Admin Operations</p>
        <h2 className="text-xl font-extrabold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={triggerScanner}
            className="p-5 gcc-well hover:border-[#D4AF37] hover:bg-[#D4AF37]/[0.07] transition-all text-left group"
          >
            <ChartBarIcon className="w-8 h-8 text-[#FFD700] mb-3" />
            <h3 className="font-extrabold text-white group-hover:text-[#FFD700] mb-1">Run Scanner</h3>
            <p className="text-sm text-[#94A3B8]">Manually trigger scanner execution</p>
          </button>

          <Link
            to="/admin/users"
            className="p-5 gcc-well hover:border-[#D4AF37] hover:bg-[#D4AF37]/[0.07] transition-all group"
          >
            <UsersIcon className="w-8 h-8 text-[#10B981] mb-3" />
            <h3 className="font-extrabold text-white group-hover:text-[#FFD700] mb-1">Manage Users</h3>
            <p className="text-sm text-[#94A3B8]">View and manage all accounts and roles</p>
          </Link>

          <Link
            to="/admin/scanner"
            className="p-5 gcc-well hover:border-[#D4AF37] hover:bg-[#D4AF37]/[0.07] transition-all group"
          >
            <ChartBarIcon className="w-8 h-8 text-[#E5B83B] mb-3" />
            <h3 className="font-extrabold text-white group-hover:text-[#FFD700] mb-1">Scanner Config</h3>
            <p className="text-sm text-[#94A3B8]">Configure scanner strategies &amp; intervals</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
