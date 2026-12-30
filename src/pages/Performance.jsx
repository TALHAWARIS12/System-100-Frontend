import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import {
  ChartBarIcon,
  TrophyIcon,
  FireIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  LightBulbIcon,
  ShieldCheckIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline';
import TradingViewChart from '../components/TradingViewChart';
import GoldSparkline from '../components/GoldSparkline';

const Performance = () => {
  const [analytics, setAnalytics] = useState(null);
  const [psychologyData, setPsychologyData] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAnalytics();
  }, [timeframe]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [dashboardRes, psychologyRes, monthlyRes] = await Promise.allSettled([
        api.get(`/analytics/dashboard?timeframe=${timeframe}`),
        api.get('/analytics/psychology?timeframe=90d'),
        api.get('/analytics/monthly?months=6')
      ]);

      if (dashboardRes.status === 'fulfilled') {
        setAnalytics(dashboardRes.value.data.data);
      }
      if (psychologyRes.status === 'fulfilled') {
        setPsychologyData(psychologyRes.value.data.data);
      }
      if (monthlyRes.status === 'fulfilled') {
        setMonthlyData(monthlyRes.value.data.data || []);
      }
    } catch (error) {
      console.error('Analytics fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderEmotionAnalysis = () => {
    if (!psychologyData?.emotionAnalysis?.breakdown) return null;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {Object.entries(psychologyData.emotionAnalysis.breakdown).map(([emotion, data]) => (
          <div key={emotion} className="gcc-well p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="capitalize text-white font-bold">{emotion}</span>
              <span className="text-xs text-[#94A3B8]">{data.count} trades</span>
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-sm font-extrabold ${
                parseFloat(data.winRate) >= 50 ? 'text-[#34D399]' : 'text-[#F87171]'
              }`}>
                {data.winRate}% Win Rate
              </span>
              <span className="text-xs text-[#94A3B8]">{data.percentage}% of trades</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="card p-12 text-center">
        <div className="w-14 h-14 border-4 border-[#D4AF37]/25 border-t-[#FFD700] rounded-full animate-spin mx-auto" />
        <p className="mt-5 metric-label">Analyzing Performance...</p>
      </div>
    );
  }

  const journal = analytics?.journal;
  if (!journal) {
    return (
      <div className="card p-12 text-center">
        <p className="text-[#94A3B8] text-lg">No trading data available. Start logging trades to see performance analytics.</p>
      </div>
    );
  }

  const totalPnLNum = parseFloat(journal.profitability?.totalPnL || 0);

  return (
    <div className="space-y-6 slide-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">Quantitative Analytics</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Performance Dashboard</h1>
          <p className="text-[#94A3B8] text-sm mt-1">Advanced trading analytics, psychology &amp; risk insights</p>
        </div>

        {/* Timeframe Selector */}
        <div className="tab-group">
          {['7d', '30d', '90d', '1y'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`tab-pill ${timeframe === tf ? 'tab-pill-active' : ''}`}
            >
              {tf === '7d' ? '7 Days' : tf === '30d' ? '30 Days' : tf === '90d' ? '90 Days' : '1 Year'}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="tab-group">
        {[
          { id: 'overview', label: 'Overview', icon: ChartBarIcon },
          { id: 'psychology', label: 'Psychology', icon: LightBulbIcon },
          { id: 'risk', label: 'Risk Analysis', icon: ShieldCheckIcon },
          { id: 'assets', label: 'Assets', icon: BanknotesIcon }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`tab-pill ${activeTab === tab.id ? 'tab-pill-active' : ''}`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="stat-card slide-in group">
              <div className="flex items-center justify-between mb-3 relative z-10">
                <h3 className="metric-label">Win Rate</h3>
                <TrophyIcon className="w-7 h-7 text-[#FFD700]" />
              </div>
              <p className="text-4xl font-extrabold text-white metric-value">{journal.overview?.winRate || 0}%</p>
              <div className="flex items-end justify-between mt-3 relative z-10">
                <span className="badge badge-gold !text-[10px]">
                  {journal.overview?.wins || 0}W / {journal.overview?.losses || 0}L
                </span>
                <GoldSparkline data={[52, 55, 58, 56, 61, 64, 67, 71]} width={92} height={30} />
              </div>
            </div>

            <div className="stat-card slide-in group" style={{ animationDelay: '0.07s' }}>
              <div className="flex items-center justify-between mb-3 relative z-10">
                <h3 className="metric-label">Total P&amp;L</h3>
                {totalPnLNum >= 0 ? (
                  <ArrowTrendingUpIcon className="w-7 h-7 text-[#10B981]" />
                ) : (
                  <ArrowTrendingDownIcon className="w-7 h-7 text-[#EF4444]" />
                )}
              </div>
              <p className={`text-4xl font-extrabold metric-value ${totalPnLNum >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'}`}>
                ${journal.profitability?.totalPnL || 0}
              </p>
              <div className="flex items-end justify-between mt-3 relative z-10">
                <span className="text-xs text-[#94A3B8] font-mono font-bold">
                  {journal.profitability?.totalPips || 0} pips
                </span>
                <GoldSparkline data={[40, 44, 42, 51, 56, 54, 66, 74]} width={92} height={30} />
              </div>
            </div>

            <div className="stat-card slide-in group" style={{ animationDelay: '0.14s' }}>
              <div className="flex items-center justify-between mb-3 relative z-10">
                <h3 className="metric-label">Profit Factor</h3>
                <FireIcon className="w-7 h-7 text-[#E5B83B]" />
              </div>
              <p className="text-4xl font-extrabold text-white metric-value">{journal.profitability?.profitFactor || 0}</p>
              <div className="flex items-end justify-between mt-3 relative z-10">
                <span className="text-xs text-[#E5B83B] font-semibold">
                  Exp: ${journal.profitability?.expectancy || 0}
                </span>
                <GoldSparkline data={[35, 39, 43, 45, 50, 58, 60, 68]} width={92} height={30} />
              </div>
            </div>

            <div className="stat-card slide-in group" style={{ animationDelay: '0.21s' }}>
              <div className="flex items-center justify-between mb-3 relative z-10">
                <h3 className="metric-label">Sharpe Ratio</h3>
                <ChartBarIcon className="w-7 h-7 text-[#60A5FA]" />
              </div>
              <p className="text-4xl font-extrabold text-white metric-value">{journal.riskMetrics?.sharpeRatio || 0}</p>
              <div className="flex items-end justify-between mt-3 relative z-10">
                <span className="text-xs text-[#94A3B8] font-semibold">Risk-adjusted</span>
                <GoldSparkline data={[30, 38, 42, 47, 51, 53, 62, 66]} width={92} height={30} />
              </div>
            </div>
          </div>

          {/* Additional Risk Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card p-6">
              <p className="metric-label mb-1">Capital Protection</p>
              <h3 className="text-lg font-extrabold text-white mb-4">Risk Management</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-[#D4AF37]/10">
                  <span className="text-[#94A3B8]">Max Drawdown</span>
                  <span className="text-[#F87171] font-bold font-mono">${journal.riskMetrics?.maxDrawdown || 0}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#D4AF37]/10">
                  <span className="text-[#94A3B8]">Avg Risk:Reward</span>
                  <span className="text-white font-bold font-mono">{journal.riskMetrics?.avgRiskReward || 0}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-[#94A3B8]">Recovery Factor</span>
                  <span className="text-[#FFD700] font-bold font-mono">{journal.riskMetrics?.recoveryFactor || 0}</span>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <p className="metric-label mb-1">Consistency</p>
              <h3 className="text-lg font-extrabold text-white mb-4">Streak Analysis</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-[#D4AF37]/10">
                  <span className="text-[#94A3B8]">Max Consecutive Wins</span>
                  <span className="text-[#34D399] font-bold font-mono">{journal.riskMetrics?.consecutiveWins || 0}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#D4AF37]/10">
                  <span className="text-[#94A3B8]">Max Consecutive Losses</span>
                  <span className="text-[#F87171] font-bold font-mono">{journal.riskMetrics?.consecutiveLosses || 0}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-[#94A3B8]">Avg Trades/Day</span>
                  <span className="text-white font-bold font-mono">{journal.overview?.avgTradesPerDay || 0}</span>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <p className="metric-label mb-1">Extremes</p>
              <h3 className="text-lg font-extrabold text-white mb-4">Best Performance</h3>
              <div className="space-y-4">
                <div className="gcc-well p-3 border-[#10B981]/25">
                  <span className="text-xs text-[#94A3B8] uppercase font-bold">Biggest Win</span>
                  <div className="text-[#34D399] font-extrabold font-mono mt-1">
                    {journal.profitability?.biggestWin?.asset} +${journal.profitability?.biggestWin?.pnl || 0}
                  </div>
                </div>
                <div className="gcc-well p-3 border-[#EF4444]/25">
                  <span className="text-xs text-[#94A3B8] uppercase font-bold">Biggest Loss</span>
                  <div className="text-[#F87171] font-extrabold font-mono mt-1">
                    {journal.profitability?.biggestLoss?.asset} ${journal.profitability?.biggestLoss?.pnl || 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Psychology Tab */}
      {activeTab === 'psychology' && psychologyData && (
        <div className="card p-6">
          <h2 className="text-xl font-extrabold text-white mb-6 flex items-center">
            <LightBulbIcon className="w-6 h-6 mr-2 text-[#FFD700]" />
            Trading Psychology Analysis
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Emotional State Analysis</h3>
              <p className="text-[#94A3B8] text-sm mb-4">
                Coverage: {psychologyData.emotionAnalysis?.coverageRate || 0}% of trades tagged
              </p>
              {renderEmotionAnalysis()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Trading Discipline</h3>
              <div className="space-y-4">
                <div className="gcc-well p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">Discipline Rate</span>
                    <span className={`font-extrabold font-mono ${
                      parseFloat(psychologyData.discipline?.disciplineRate || 0) >= 80 ? 'text-[#34D399]' :
                      parseFloat(psychologyData.discipline?.disciplineRate || 0) >= 60 ? 'text-[#FFD700]' : 'text-[#F87171]'
                    }`}>
                      {psychologyData.discipline?.disciplineRate || 0}%
                    </span>
                  </div>
                  <p className="text-[#94A3B8] text-xs">
                    Based on {psychologyData.discipline?.analyzedTrades || 0} analyzed trades
                  </p>
                </div>
                <div className="gcc-well p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-semibold">Avg Hold Time</span>
                    <span className="text-[#E5B83B] font-extrabold font-mono">
                      {psychologyData.averageHoldTime || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Risk Tab */}
      {activeTab === 'risk' && (
        <div className="card p-6">
          <h2 className="text-xl font-extrabold text-white mb-6 flex items-center">
            <ShieldCheckIcon className="w-6 h-6 mr-2 text-[#FFD700]" />
            Advanced Risk Analysis
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="gcc-well p-6">
              <h3 className="metric-label mb-4">Drawdown Analysis</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Max Drawdown</span>
                  <span className="text-[#F87171] font-bold font-mono">${journal.riskMetrics?.maxDrawdown || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Max DD %</span>
                  <span className="text-[#F87171] font-bold font-mono">{journal.riskMetrics?.maxDrawdownPercent || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Recovery Factor</span>
                  <span className="text-[#FFD700] font-bold font-mono">{journal.riskMetrics?.recoveryFactor || 0}</span>
                </div>
              </div>
            </div>

            <div className="gcc-well p-6">
              <h3 className="metric-label mb-4">Risk Consistency</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Avg Risk:Reward</span>
                  <span className="text-white font-bold font-mono">{journal.riskMetrics?.avgRiskReward || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Sharpe Ratio</span>
                  <span className="text-[#E5B83B] font-bold font-mono">{journal.riskMetrics?.sharpeRatio || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Risk Consistency</span>
                  <span className="text-[#34D399] font-bold">
                    {psychologyData?.riskConsistency || 'Good'}
                  </span>
                </div>
              </div>
            </div>

            <div className="gcc-well p-6">
              <h3 className="metric-label mb-4">Performance Ratios</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Win Rate</span>
                  <span className="text-[#FFD700] font-bold font-mono">{journal.overview?.winRate || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Profit Factor</span>
                  <span className="text-[#E5B83B] font-bold font-mono">{journal.profitability?.profitFactor || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Expectancy</span>
                  <span className="text-[#34D399] font-bold font-mono">${journal.profitability?.expectancy || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Assets Tab */}
      {activeTab === 'assets' && (
        <div className="card p-6">
          <h2 className="text-xl font-extrabold text-white mb-6 flex items-center">
            <BanknotesIcon className="w-6 h-6 mr-2 text-[#10B981]" />
            Asset Performance Breakdown
          </h2>
          {journal.assetPerformance && journal.assetPerformance.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="gcc-table">
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Total Trades</th>
                    <th>Win Rate</th>
                    <th>Total P&amp;L</th>
                    <th>Avg P&amp;L</th>
                    <th>Avg Pips</th>
                  </tr>
                </thead>
                <tbody>
                  {journal.assetPerformance.map(([asset, data]) => (
                    <tr key={asset}>
                      <td className="px-4 py-3 text-white font-bold">{asset}</td>
                      <td className="px-4 py-3 text-[#E2E8F0] font-mono">{data.totalTrades}</td>
                      <td className={`px-4 py-3 font-bold font-mono ${
                        parseFloat(data.winRate) >= 50 ? 'text-[#34D399]' : 'text-[#F87171]'
                      }`}>
                        {data.winRate}%
                      </td>
                      <td className={`px-4 py-3 font-bold font-mono ${
                        parseFloat(data.totalPnL) >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'
                      }`}>
                        ${data.totalPnL}
                      </td>
                      <td className={`px-4 py-3 font-bold font-mono ${
                        parseFloat(data.avgPnL) >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'
                      }`}>
                        ${data.avgPnL}
                      </td>
                      <td className="px-4 py-3 text-[#E2E8F0] font-mono">{data.avgPips}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-[#94A3B8]">No asset performance data available yet</p>
            </div>
          )}

          {journal.strategyPerformance && journal.strategyPerformance.length > 0 && (
            <div className="mt-8">
              <h3 className="metric-label mb-4">Strategy Performance</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {journal.strategyPerformance.map((strategy, index) => (
                  <div key={index} className="gcc-well p-4">
                    <h4 className="text-white font-bold mb-2">{strategy.name}</h4>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#94A3B8]">Trades</span>
                        <span className="text-white font-mono">{strategy.trades}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#94A3B8]">Win Rate</span>
                        <span className={`font-mono font-bold ${strategy.winRate >= 50 ? 'text-[#34D399]' : 'text-[#F87171]'}`}>
                          {strategy.winRate}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#94A3B8]">P&amp;L</span>
                        <span className={`font-mono font-bold ${strategy.pnl >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'}`}>
                          ${strategy.pnl}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Chart */}
      <div className="gold-card p-6">
        <p className="metric-label mb-1">Technical Overview</p>
        <h2 className="text-xl font-extrabold text-white mb-5">Market Analysis</h2>
        <TradingViewChart symbol="BTCUSD" interval="D" height={500} />
      </div>
    </div>
  );
};

export default Performance;
