import React, { useState, useEffect, useMemo } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const TradeJournal = () => {
  const [entries, setEntries] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [activeTab, setActiveTab] = useState('journal');
  const [filters, setFilters] = useState({ status: '', direction: '', asset: '', timeframe: '' });
  const [form, setForm] = useState({
    asset: 'XAUUSD', direction: 'long', entry: '', exit: '', stopLoss: '', takeProfit: '',
    lotSize: '0.01', strategy: '', timeframe: '1h', notes: '', emotionTag: 'neutral',
    status: 'planned', enteredAt: '', exitedAt: ''
  });

  const emotionOptions = [
    { value: 'confident', label: '😎 Confident', color: 'text-[#34D399]' },
    { value: 'calm', label: '😌 Calm', color: 'text-[#93C5FD]' },
    { value: 'neutral', label: '😐 Neutral', color: 'text-[#94A3B8]' },
    { value: 'anxious', label: '😰 Anxious', color: 'text-[#FFD700]' },
    { value: 'fearful', label: '😨 Fearful', color: 'text-[#E5B83B]' },
    { value: 'greedy', label: '🤑 Greedy', color: 'text-[#F87171]' },
    { value: 'frustrated', label: '😤 Frustrated', color: 'text-[#EF4444]' }
  ];

  const timeframes = ['1m', '5m', '15m', '1h', '4h', '1d', '1w'];
  const assets = ['XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'NZDUSD', 'USDCHF', 'GBPJPY', 'EURJPY'];

  useEffect(() => {
    fetchEntries();
    fetchAnalytics();
    fetchComparison();
  }, []);

  const fetchEntries = async () => {
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
      const res = await api.get(`/journal?${params}`);
      setEntries(res.data.entries);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/journal/analytics');
      const data = res.data?.analytics || {};
      setAnalytics({
        totalTrades: data.overview?.totalTrades || 0,
        wins: data.overview?.wins || 0,
        losses: data.overview?.losses || 0,
        breakeven: data.overview?.breakeven || 0,
        winRate: data.overview?.winRate || 0,
        totalPnl: data.overview?.totalPnl || 0,
        averagePnl: data.overview?.averagePnl || 0,
        totalPips: data.overview?.totalPips || 0,
        averageRiskReward: data.overview?.averageRiskReward || 0,
        maxDrawdown: data.overview?.maxDrawdown || 0,
        profitFactor: data.overview?.profitFactor || 0,
        avgWin: data.overview?.wins > 0 ? (data.overview?.totalPnl > 0 ? data.overview.totalPnl / data.overview.wins : 0) : 0,
        avgLoss: data.overview?.losses > 0 ? (Math.abs(data.overview?.totalPnl) / data.overview.losses) : 0,
        equityCurve: (data.equityCurve || []).map((d, i, arr) => ({
          ...d,
          cumulative: d.equity != null ? d.equity : (arr.slice(0, i + 1).reduce((s, x) => s + (x.pnl || 0), 0))
        })),
        byStrategy: (data.strategyBreakdown || []).map((s) => ({ strategy: s.strategy, pnl: s.pnl, count: s.trades })),
        byEmotion: (data.emotionBreakdown || []).map((e) => ({ emotionTag: e.emotion, pnl: e.pnl, count: e.trades })),
        monthly: (data.monthlyBreakdown || []).map((m) => ({ month: m.month, pnl: m.pnl, count: m.trades }))
      });
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComparison = async () => {
    try {
      const res = await api.get('/journal/compare');
      setComparison(res.data.comparison || null);
    } catch (err) {
      console.error('Comparison fetch error:', err);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [filters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      Object.keys(payload).forEach((k) => { if (!payload[k]) delete payload[k]; });

      if (editingEntry) {
        await api.put(`/journal/${editingEntry.id}`, payload);
        toast.success('Entry updated');
      } else {
        await api.post('/journal', payload);
        toast.success('Entry created');
      }
      setShowForm(false);
      setEditingEntry(null);
      resetForm();
      fetchEntries();
      fetchAnalytics();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving entry');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this journal entry?')) return;
    try {
      await api.delete(`/journal/${id}`);
      toast.success('Entry deleted');
      fetchEntries();
      fetchAnalytics();
    } catch (err) {
      toast.error('Error deleting entry');
    }
  };

  const handleEdit = (entry) => {
    setForm({
      asset: entry.asset, direction: entry.direction, entry: entry.entry || '',
      exit: entry.exit || '', stopLoss: entry.stopLoss || '', takeProfit: entry.takeProfit || '',
      lotSize: entry.lotSize || '0.01', strategy: entry.strategy || '', timeframe: entry.timeframe || '1h',
      notes: entry.notes || '', emotionTag: entry.emotionTag || 'neutral',
      status: entry.status, enteredAt: entry.enteredAt || '', exitedAt: entry.exitedAt || ''
    });
    setEditingEntry(entry);
    setShowForm(true);
  };

  const resetForm = () => {
    setForm({
      asset: 'XAUUSD', direction: 'long', entry: '', exit: '', stopLoss: '', takeProfit: '',
      lotSize: '0.01', strategy: '', timeframe: '1h', notes: '', emotionTag: 'neutral',
      status: 'planned', enteredAt: '', exitedAt: ''
    });
  };

  const equityData = useMemo(() => {
    if (!analytics?.equityCurve) return [];
    return analytics.equityCurve;
  }, [analytics]);

  // Glowing Gold Vector Equity Curve
  const EquityCurve = ({ data }) => {
    if (!data || data.length < 2) {
      return <div className="text-center text-[#94A3B8] py-8">Not enough data for equity curve</div>;
    }

    const w = 600;
    const h = 200;
    const pad = 36;
    const values = data.map((d) => d.cumulative);
    const min = Math.min(...values, 0);
    const max = Math.max(...values);
    const range = max - min || 1;

    const points = data.map((d, i) => ({
      x: pad + (i / (data.length - 1)) * (w - 2 * pad),
      y: h - pad - ((d.cumulative - min) / range) * (h - 2 * pad)
    }));

    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const areaD = `${pathD} L ${points[points.length - 1].x} ${h - pad} L ${points[0].x} ${h - pad} Z`;

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full">
        <defs>
          <linearGradient id="gccEquityGoldGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.34" />
            <stop offset="75%" stopColor="#D4AF37" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </linearGradient>
          <filter id="gccEquityGlow" x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {min < 0 && (
          <line
            x1={pad}
            y1={h - pad - ((0 - min) / range) * (h - 2 * pad)}
            x2={w - pad}
            y2={h - pad - ((0 - min) / range) * (h - 2 * pad)}
            stroke="rgba(212, 175, 55, 0.35)"
            strokeWidth="0.75"
            strokeDasharray="4"
          />
        )}
        <path d={areaD} fill="url(#gccEquityGoldGrad)" />
        <path d={pathD} fill="none" stroke="#D4AF37" strokeWidth="2.4" filter="url(#gccEquityGlow)" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3.2" fill={data[i].pnl >= 0 ? '#10B981' : '#EF4444'} stroke="#091124" strokeWidth="1" />
        ))}
      </svg>
    );
  };

  const StatCard = ({ label, value, color = 'text-white', sub }) => (
    <div className="stat-card !p-4 text-center">
      <p className="metric-label !text-[10px] mb-1.5">{label}</p>
      <p className={`text-2xl font-extrabold metric-value ${color}`}>{value}</p>
      {sub && <p className="text-[11px] text-[#94A3B8] mt-1">{sub}</p>}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">Execution Ledger</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Trade Journal</h1>
          <p className="text-[#94A3B8] text-sm mt-1">Track, audit, and optimize your trading execution</p>
        </div>
        <button onClick={() => { resetForm(); setEditingEntry(null); setShowForm(true); }} className="btn btn-gold px-6">
          + New Entry
        </button>
      </div>

      {/* Tabs */}
      <div className="tab-group">
        {['journal', 'analytics', 'compare'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`tab-pill uppercase ${activeTab === tab ? 'tab-pill-active' : ''}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'journal' && (
        <>
          <div className="card p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} className="input text-sm">
                <option value="">All Status</option>
                <option value="planned">Planned</option>
                <option value="active">Active</option>
                <option value="closed">Closed</option>
              </select>
              <select value={filters.direction} onChange={(e) => setFilters((f) => ({ ...f, direction: e.target.value }))} className="input text-sm">
                <option value="">All Directions</option>
                <option value="long">Long</option>
                <option value="short">Short</option>
              </select>
              <select value={filters.asset} onChange={(e) => setFilters((f) => ({ ...f, asset: e.target.value }))} className="input text-sm">
                <option value="">All Assets</option>
                {assets.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
              <select value={filters.timeframe} onChange={(e) => setFilters((f) => ({ ...f, timeframe: e.target.value }))} className="input text-sm">
                <option value="">All Timeframes</option>
                {timeframes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="gcc-table">
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Direction</th>
                    <th>Entry</th>
                    <th>Exit</th>
                    <th>SL / TP</th>
                    <th>P&amp;L</th>
                    <th>Emotion</th>
                    <th>Status</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="text-center py-12 text-[#94A3B8]">
                        <span className="text-3xl block mb-2">📓</span>
                        No journal entries yet. Start tracking your trades!
                      </td>
                    </tr>
                  ) : (
                    entries.map((e) => (
                      <tr key={e.id}>
                        <td className="p-4 font-extrabold text-white">{e.asset}</td>
                        <td className="p-4">
                          <span className={`badge ${e.direction === 'long' ? 'badge-green' : 'badge-red'}`}>
                            {e.direction?.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-4 text-[#E2E8F0] font-mono">{e.entry || '-'}</td>
                        <td className="p-4 text-[#E2E8F0] font-mono">{e.exit || '-'}</td>
                        <td className="p-4 font-mono">
                          <span className="text-[#F87171]">{e.stopLoss || '-'}</span>
                          <span className="text-[#94A3B8]"> / </span>
                          <span className="text-[#34D399]">{e.takeProfit || '-'}</span>
                        </td>
                        <td className={`p-4 font-extrabold font-mono ${e.pnl > 0 ? 'text-[#34D399]' : e.pnl < 0 ? 'text-[#F87171]' : 'text-[#94A3B8]'}`}>
                          {e.pnl != null ? `${e.pnl > 0 ? '+' : ''}$${parseFloat(e.pnl).toFixed(2)}` : '-'}
                          {e.pips != null && <span className="text-[11px] block text-[#94A3B8] font-normal">{e.pips} pips</span>}
                        </td>
                        <td className="p-4 text-[#E2E8F0]">
                          {emotionOptions.find((em) => em.value === e.emotionTag)?.label || '-'}
                        </td>
                        <td className="p-4">
                          <span className={`badge ${
                            e.status === 'closed' ? 'badge-secondary' :
                            e.status === 'active' ? 'badge-green' :
                            'badge-gold'
                          }`}>
                            {e.status}
                          </span>
                        </td>
                        <td className="p-4 text-center whitespace-nowrap">
                          <button onClick={() => handleEdit(e)} className="text-[#E5B83B] hover:text-[#FFD700] mr-3 text-xs font-bold uppercase">Edit</button>
                          <button onClick={() => handleDelete(e.id)} className="text-[#F87171] hover:text-[#EF4444] text-xs font-bold uppercase">Del</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard label="Total Trades" value={analytics.totalTrades || 0} />
            <StatCard label="Win Rate" value={`${(analytics.winRate || 0).toFixed(1)}%`}
              color={analytics.winRate >= 50 ? 'text-[#34D399]' : 'text-[#F87171]'} />
            <StatCard label="Total P&L" value={`$${(analytics.totalPnl || 0).toFixed(2)}`}
              color={analytics.totalPnl >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'} />
            <StatCard label="Avg Win" value={`$${(analytics.avgWin || 0).toFixed(2)}`} color="text-[#34D399]" />
            <StatCard label="Avg Loss" value={`$${(analytics.avgLoss || 0).toFixed(2)}`} color="text-[#F87171]" />
            <StatCard label="Profit Factor" value={(analytics.profitFactor || 0).toFixed(2)}
              color={analytics.profitFactor >= 1 ? 'text-[#FFD700]' : 'text-[#F87171]'} />
          </div>

          <div className="gold-card p-6">
            <h3 className="metric-label mb-4">Cumulative Equity Curve</h3>
            <EquityCurve data={equityData} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {analytics.byStrategy && analytics.byStrategy.length > 0 && (
              <div className="card p-6">
                <h3 className="metric-label mb-4">By Strategy</h3>
                <div className="space-y-3">
                  {analytics.byStrategy.map((s, i) => (
                    <div key={i} className="flex items-center justify-between py-1.5 border-b border-[#D4AF37]/10 last:border-0">
                      <span className="text-sm text-[#E2E8F0] font-semibold">{s.strategy || 'N/A'}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-[#94A3B8]">{s.count} trades</span>
                        <span className={`text-sm font-bold font-mono ${parseFloat(s.pnl) >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'}`}>
                          ${parseFloat(s.pnl).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {analytics.byEmotion && analytics.byEmotion.length > 0 && (
              <div className="card p-6">
                <h3 className="metric-label mb-4">By Emotion</h3>
                <div className="space-y-3">
                  {analytics.byEmotion.map((e, i) => {
                    const emo = emotionOptions.find((em) => em.value === e.emotionTag);
                    return (
                      <div key={i} className="flex items-center justify-between py-1.5 border-b border-[#D4AF37]/10 last:border-0">
                        <span className={`text-sm font-semibold ${emo?.color || 'text-[#E2E8F0]'}`}>{emo?.label || e.emotionTag}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-[#94A3B8]">{e.count} trades</span>
                          <span className={`text-sm font-bold font-mono ${parseFloat(e.pnl) >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'}`}>
                            ${parseFloat(e.pnl).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {analytics.monthly && analytics.monthly.length > 0 && (
              <div className="card p-6">
                <h3 className="metric-label mb-4">Monthly P&amp;L</h3>
                <div className="space-y-3">
                  {analytics.monthly.slice(-6).map((m, i) => (
                    <div key={i} className="flex items-center justify-between py-1.5 border-b border-[#D4AF37]/10 last:border-0">
                      <span className="text-sm text-[#E2E8F0] font-semibold">{m.month}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-[#94A3B8]">{m.count} trades</span>
                        <span className={`text-sm font-bold font-mono ${parseFloat(m.pnl) >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'}`}>
                          ${parseFloat(m.pnl).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'compare' && (
        <div className="space-y-6">
          {comparison && comparison.userMetrics ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard label="Linked Trades" value={comparison.userMetrics.totalTrades || 0} />
                <StatCard label="Your Win Rate" value={`${(comparison.userMetrics.winRate || 0).toFixed(1)}%`}
                  color={comparison.userMetrics.winRate >= 50 ? 'text-[#34D399]' : 'text-[#F87171]'} />
                <StatCard label="Your Total P&L" value={`$${(comparison.userMetrics.totalPnl || 0).toFixed(2)}`}
                  color={comparison.userMetrics.totalPnl >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'} />
              </div>

              {comparison.comparisons && comparison.comparisons.length > 0 ? (
                <div className="card p-0 overflow-hidden">
                  <div className="p-4 border-b border-[#D4AF37]/20">
                    <h3 className="metric-label">Your Trades vs Educator Signals</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="gcc-table">
                      <thead>
                        <tr>
                          <th>Asset</th>
                          <th>Your Entry</th>
                          <th>Signal Entry</th>
                          <th>Your P&amp;L</th>
                          <th>Timing Diff</th>
                          <th>Result</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparison.comparisons.map((c, i) => (
                          <tr key={i}>
                            <td className="p-4 font-bold text-white">{c.trade?.asset || '-'}</td>
                            <td className="p-4 text-[#E2E8F0] font-mono">{c.trade?.entry || '-'}</td>
                            <td className="p-4 text-[#E2E8F0] font-mono">{c.signal?.entryPrice || c.signal?.entry || '-'}</td>
                            <td className={`p-4 font-bold font-mono ${(c.trade?.pnl || 0) >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'}`}>
                              {c.trade?.pnl != null ? `${c.trade.pnl > 0 ? '+' : ''}$${parseFloat(c.trade.pnl).toFixed(2)}` : '-'}
                            </td>
                            <td className="p-4 text-[#94A3B8] font-mono">
                              {c.timingDifference != null ? `${c.timingDifference > 0 ? '+' : ''}${Math.round(c.timingDifference)}m` : '-'}
                            </td>
                            <td className="p-4">
                              <span className={`badge ${
                                c.trade?.result === 'win' ? 'badge-green' :
                                c.trade?.result === 'loss' ? 'badge-red' :
                                'badge-secondary'
                              }`}>
                                {c.trade?.result || '-'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="card p-12 text-center text-[#94A3B8]">
                  <span className="text-4xl block mb-3">📊</span>
                  <p className="font-bold text-white">No linked signal trades found</p>
                  <p className="text-sm mt-1">Link your journal entries to educator signals to see comparisons</p>
                </div>
              )}
            </>
          ) : (
            <div className="card p-12 text-center text-[#94A3B8]">
              <span className="text-4xl block mb-3">📊</span>
              <p className="font-bold text-white">No comparison data yet</p>
              <p className="text-sm mt-1">Link your trades to educator signals when creating journal entries</p>
            </div>
          )}
        </div>
      )}

      {/* Modal Form */}
      {showForm && (
        <div className="gcc-modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="gold-card p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-extrabold text-white mb-6">
              {editingEntry ? 'Edit Journal Entry' : 'New Journal Entry'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Asset</label>
                  <select value={form.asset} onChange={(e) => setForm((f) => ({ ...f, asset: e.target.value }))} className="input">
                    {assets.map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Direction</label>
                  <div className="flex gap-2">
                    {['long', 'short'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, direction: d }))}
                        className={`flex-1 py-2.5 rounded-lg text-xs font-extrabold uppercase border transition-all ${
                          form.direction === d
                            ? d === 'long'
                              ? 'bg-[#10B981]/20 border-[#10B981] text-[#34D399]'
                              : 'bg-[#EF4444]/20 border-[#EF4444] text-[#F87171]'
                            : 'border-[#D4AF37]/20 text-[#94A3B8]'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Entry Price</label>
                  <input type="number" step="any" value={form.entry} onChange={(e) => setForm((f) => ({ ...f, entry: e.target.value }))} className="input font-mono" placeholder="0.00" />
                </div>
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Exit Price</label>
                  <input type="number" step="any" value={form.exit} onChange={(e) => setForm((f) => ({ ...f, exit: e.target.value }))} className="input font-mono" placeholder="0.00" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Stop Loss</label>
                  <input type="number" step="any" value={form.stopLoss} onChange={(e) => setForm((f) => ({ ...f, stopLoss: e.target.value }))} className="input font-mono" placeholder="0.00" />
                </div>
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Take Profit</label>
                  <input type="number" step="any" value={form.takeProfit} onChange={(e) => setForm((f) => ({ ...f, takeProfit: e.target.value }))} className="input font-mono" placeholder="0.00" />
                </div>
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Lot Size</label>
                  <input type="number" step="0.01" value={form.lotSize} onChange={(e) => setForm((f) => ({ ...f, lotSize: e.target.value }))} className="input font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Strategy</label>
                  <input type="text" value={form.strategy} onChange={(e) => setForm((f) => ({ ...f, strategy: e.target.value }))} className="input" placeholder="e.g. GOLD CIRCLE CAPITAL Gold" />
                </div>
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Timeframe</label>
                  <select value={form.timeframe} onChange={(e) => setForm((f) => ({ ...f, timeframe: e.target.value }))} className="input">
                    {timeframes.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Status</label>
                  <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className="input">
                    <option value="planned">Planned</option>
                    <option value="active">Active</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Emotion</label>
                  <select value={form.emotionTag} onChange={(e) => setForm((f) => ({ ...f, emotionTag: e.target.value }))} className="input">
                    {emotionOptions.map((e) => <option key={e.value} value={e.value}>{e.label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block metric-label !text-[10px] mb-1.5">Notes</label>
                <textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} className="input" rows="3" placeholder="Trade rationale, market context, lessons..." />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn btn-gold flex-1">{editingEntry ? 'Update' : 'Create'} Entry</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary flex-1">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TradeJournal;
