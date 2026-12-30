import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import GoldSparkline from '../components/GoldSparkline';

const ReferralDashboard = () => {
  const { user } = useAuthStore();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/referrals/dashboard');
      setDashboard(res.data);
    } catch (err) {
      console.error('Referral fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const referralLink = dashboard?.referralLink || `${window.location.origin}/register?ref=${user?.referralCode || ''}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast.success('Referral link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700] rounded-full animate-spin" />
      </div>
    );
  }

  const stats = dashboard?.stats || {};
  const referrals = dashboard?.referrals || [];

  return (
    <div className="space-y-6 slide-in">
      <div className="pb-5 border-b border-[#D4AF37]/20">
        <p className="metric-label mb-1">Partner Rewards</p>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Referral Program</h1>
        <p className="text-[#94A3B8] text-sm mt-1">Earn 20% recurring commission on every referral&apos;s Gold Circle membership</p>
      </div>

      {/* Referral Link */}
      <div className="gold-card p-6">
        <h3 className="metric-label mb-3">Your Exclusive Referral Link</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            readOnly
            value={referralLink}
            className="input flex-1 text-sm font-mono"
          />
          <button onClick={copyLink} className={`btn ${copied ? 'btn-gold' : 'btn-gold-secondary'} px-6 min-w-[120px]`}>
            {copied ? '✓ Copied' : 'Copy Link'}
          </button>
        </div>
        <p className="text-xs text-[#94A3B8] mt-2.5">Share this link with fellow traders to earn 20% recurring commission</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card !p-5">
          <p className="metric-label !text-[10px] mb-1.5">Total Referrals</p>
          <p className="text-3xl font-extrabold text-white metric-value">{stats.totalReferrals || 0}</p>
          <div className="mt-2">
            <GoldSparkline data={[2, 4, 3, 6, 8, 9, 12]} width={90} height={26} />
          </div>
        </div>
        <div className="stat-card !p-5">
          <p className="metric-label !text-[10px] mb-1.5">Active Subs</p>
          <p className="text-3xl font-extrabold text-[#34D399] metric-value">{stats.activeReferrals || 0}</p>
          <div className="mt-2">
            <GoldSparkline data={[1, 2, 3, 4, 5, 7, 8]} width={90} height={26} />
          </div>
        </div>
        <div className="stat-card !p-5">
          <p className="metric-label !text-[10px] mb-1.5">Total Earned</p>
          <p className="text-3xl font-extrabold text-[#FFD700] metric-value">${(stats.totalCommission || 0).toFixed(2)}</p>
          <div className="mt-2">
            <GoldSparkline data={[10, 22, 35, 48, 60, 78, 95]} width={90} height={26} />
          </div>
        </div>
        <div className="stat-card !p-5">
          <p className="metric-label !text-[10px] mb-1.5">Link Clicks</p>
          <p className="text-3xl font-extrabold text-white metric-value">{stats.totalClicks || 0}</p>
          <div className="mt-2">
            <GoldSparkline data={[12, 18, 25, 21, 34, 42, 51]} width={90} height={26} />
          </div>
        </div>
      </div>

      {/* How it Works */}
      <div className="card p-6">
        <h3 className="metric-label mb-5">How It Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5 gcc-well p-4">
            <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center flex-shrink-0">
              <span className="text-[#FFD700] font-extrabold">1</span>
            </div>
            <div>
              <p className="text-sm font-extrabold text-white">Share Your Link</p>
              <p className="text-xs text-[#94A3B8] mt-1">Share your unique referral link with traders</p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 gcc-well p-4">
            <div className="w-10 h-10 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 flex items-center justify-center flex-shrink-0">
              <span className="text-[#34D399] font-extrabold">2</span>
            </div>
            <div>
              <p className="text-sm font-extrabold text-white">They Subscribe</p>
              <p className="text-xs text-[#94A3B8] mt-1">When they sign up and activate any plan</p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 gcc-well p-4">
            <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center flex-shrink-0">
              <span className="text-[#FFD700] font-extrabold">3</span>
            </div>
            <div>
              <p className="text-sm font-extrabold text-white">Earn 20%</p>
              <p className="text-xs text-[#94A3B8] mt-1">You earn 20% commission on their subscription fee</p>
            </div>
          </div>
        </div>
      </div>

      {/* Referral List */}
      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-[#D4AF37]/20">
          <h3 className="metric-label">Your Referrals</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="gcc-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Status</th>
                <th>Commission</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {referrals.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-12 text-[#94A3B8]">
                    <span className="text-3xl block mb-2">🔗</span>
                    No referrals yet. Share your link to start earning!
                  </td>
                </tr>
              ) : (
                referrals.map((ref, i) => (
                  <tr key={i}>
                    <td className="p-4 text-white font-bold">
                      {ref.referred?.firstName} {ref.referred?.lastName}
                    </td>
                    <td className="p-4">
                      <span className={`badge ${
                        ref.status === 'active' ? 'badge-green' :
                        ref.status === 'converted' ? 'badge-gold' :
                        'badge-secondary'
                      }`}>
                        {ref.status}
                      </span>
                    </td>
                    <td className="p-4 text-[#FFD700] font-extrabold font-mono">
                      ${(ref.totalCommission || 0).toFixed(2)}
                    </td>
                    <td className="p-4 text-[#94A3B8] font-mono">
                      {new Date(ref.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReferralDashboard;
