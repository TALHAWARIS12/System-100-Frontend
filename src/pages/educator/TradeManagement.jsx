import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import { toast } from 'react-hot-toast';
import { PlusIcon, PencilIcon, TrashIcon, XMarkIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const TradeManagement = () => {
  const [trades, setTrades] = useState([]);
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTrade, setEditingTrade] = useState(null);
  const [formData, setFormData] = useState({
    asset: '',
    direction: 'buy',
    entry: '',
    stopLoss: '',
    takeProfit: '',
    takeProfit2: '',
    takeProfit3: '',
    timeframe: '1h',
    category: 'forex',
    notes: '',
    isVisible: true
  });

  useEffect(() => {
    fetchTrades();
    fetchSignals();
  }, []);

  const fetchTrades = async () => {
    try {
      const response = await api.get('/trades/educator/mine');
      setTrades(response.data.trades);
    } catch (error) {
      toast.error('Failed to fetch trades');
    } finally {
      setLoading(false);
    }
  };

  const fetchSignals = async () => {
    try {
      const response = await api.get('/scanner/results?limit=10');
      setSignals(response.data.results || []);
    } catch (error) {
      console.log('No signals available');
    }
  };

  const handleOpenModal = (trade = null) => {
    if (trade) {
      setEditingTrade(trade);
      setFormData({
        asset: trade.asset,
        direction: trade.direction,
        entry: trade.entry,
        stopLoss: trade.stopLoss,
        takeProfit: trade.takeProfit,
        takeProfit2: trade.takeProfit2 || '',
        takeProfit3: trade.takeProfit3 || '',
        timeframe: trade.timeframe || '1h',
        category: trade.category || 'forex',
        notes: trade.notes || '',
        isVisible: trade.isVisible
      });
    } else {
      setEditingTrade(null);
      setFormData({
        asset: '',
        direction: 'buy',
        entry: '',
        stopLoss: '',
        takeProfit: '',
        takeProfit2: '',
        takeProfit3: '',
        timeframe: '1h',
        category: 'forex',
        notes: '',
        isVisible: true
      });
    }
    setShowModal(true);
  };

  const populateFromSignal = (signal) => {
    const assetUpper = (signal.pair || '').toUpperCase();
    let detectedCat = 'forex';
    if (['BTC', 'ETH', 'SOL', 'XRP', 'DOGE', 'ADA', 'BNB', 'LTC'].some((c) => assetUpper.includes(c))) {
      detectedCat = 'crypto';
    } else if (['US30', 'NAS100', 'SPX', 'DJI'].some((i) => assetUpper.includes(i))) {
      detectedCat = 'indices';
    } else if (['XAU', 'XAG'].some((m) => assetUpper.includes(m))) {
      detectedCat = 'commodities';
    }

    setFormData({
      asset: signal.pair,
      direction: signal.signalType,
      entry: signal.entry,
      stopLoss: signal.stopLoss,
      takeProfit: signal.takeProfit,
      takeProfit2: signal.takeProfit2 || '',
      takeProfit3: signal.takeProfit3 || '',
      timeframe: signal.timeframe || '1h',
      category: detectedCat,
      notes: `Signal: ${signal.strategyName} - Confidence: ${signal.confidence}%`,
      isVisible: true
    });
    toast.success('Form populated from signal!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingTrade) {
        await api.put(`/trades/${editingTrade.id}`, formData);
        toast.success('Trade updated successfully');
      } else {
        await api.post('/trades', formData);
        toast.success('Trade created successfully');
      }

      setShowModal(false);
      fetchTrades();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (tradeId) => {
    if (!confirm('Are you sure you want to delete this trade?')) return;

    try {
      await api.delete(`/trades/${tradeId}`);
      toast.success('Trade deleted successfully');
      fetchTrades();
    } catch (error) {
      toast.error('Failed to delete trade');
    }
  };

  const handleCloseTrade = async (tradeId) => {
    const closePrice = prompt('Enter close price:');
    if (!closePrice) return;

    const result = prompt('Enter result (win/loss/breakeven):');
    if (!result || !['win', 'loss', 'breakeven'].includes(result)) {
      toast.error('Invalid result. Must be win, loss, or breakeven');
      return;
    }

    try {
      await api.post(`/trades/${tradeId}/close`, {
        closePrice: parseFloat(closePrice),
        result,
        pips: 0
      });
      toast.success('Trade closed successfully');
      fetchTrades();
    } catch (error) {
      toast.error('Failed to close trade');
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">Signal Publishing</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Trade Management</h1>
          <p className="text-[#94A3B8] text-sm mt-1">Create, edit, and close institutional trade ideas</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-gold">
          <PlusIcon className="w-5 h-5 mr-2 inline" />
          New Trade
        </button>
      </div>

      {/* Trades List */}
      <div className="space-y-4">
        {trades.map((trade) => (
          <div key={trade.id} className="card p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h3 className="text-2xl font-extrabold text-white">{trade.asset}</h3>
                  <span className={`badge ${trade.direction === 'buy' ? 'badge-green' : 'badge-red'}`}>
                    {trade.direction.toUpperCase()}
                  </span>
                  <span className="badge badge-cobalt !text-[10px]">
                    {trade.timeframe || '1h'}
                  </span>
                  {trade.category && (
                    <span className="badge badge-gold !text-[10px]">
                      {trade.category}
                    </span>
                  )}
                  {!trade.isVisible && (
                    <span className="badge badge-secondary !text-[10px]">Hidden</span>
                  )}
                </div>
                <p className="text-xs text-[#94A3B8] font-mono">
                  {format(new Date(trade.createdAt), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>

              <div className="flex items-center space-x-2">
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

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 gcc-well p-4">
              <div>
                <p className="metric-label !text-[10px] mb-1">Entry</p>
                <p className="text-lg font-extrabold text-white font-mono tabular-nums">
                  {parseFloat(trade.entry) >= 100 ? parseFloat(trade.entry).toFixed(2) : parseFloat(trade.entry).toFixed(5)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#F87171] font-bold uppercase tracking-wider mb-1">Stop Loss</p>
                <p className="text-lg font-extrabold text-[#F87171] font-mono tabular-nums">
                  {parseFloat(trade.stopLoss) >= 100 ? parseFloat(trade.stopLoss).toFixed(2) : parseFloat(trade.stopLoss).toFixed(5)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#34D399] font-bold uppercase tracking-wider mb-1">Take Profit</p>
                <p className="text-lg font-extrabold text-[#34D399] font-mono tabular-nums">
                  {parseFloat(trade.takeProfit) >= 100 ? parseFloat(trade.takeProfit).toFixed(2) : parseFloat(trade.takeProfit).toFixed(5)}
                </p>
              </div>
              {trade.pips && (
                <div>
                  <p className="metric-label !text-[10px] mb-1">Pips</p>
                  <p className={`text-lg font-extrabold font-mono tabular-nums ${
                    parseFloat(trade.pips) >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'
                  }`}>
                    {trade.pips > 0 ? '+' : ''}{parseFloat(trade.pips).toFixed(1)}
                  </p>
                </div>
              )}
            </div>

            {trade.notes && (
              <div className="mb-4 p-3.5 gcc-well">
                <p className="text-sm text-[#E2E8F0]">{trade.notes}</p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#D4AF37]/15">
              {trade.status === 'active' && (
                <button onClick={() => handleCloseTrade(trade.id)} className="btn btn-gold-secondary text-xs">
                  Close Trade
                </button>
              )}
              <button onClick={() => handleOpenModal(trade)} className="btn btn-secondary text-xs">
                <PencilIcon className="w-4 h-4 mr-1.5 inline" />
                Edit
              </button>
              <button onClick={() => handleDelete(trade.id)} className="btn btn-danger text-xs">
                <TrashIcon className="w-4 h-4 mr-1.5 inline" />
                Delete
              </button>
            </div>
          </div>
        ))}

        {trades.length === 0 && (
          <div className="card p-12 text-center">
            <h3 className="text-xl font-extrabold text-white mb-2">No Trades Yet</h3>
            <p className="text-[#94A3B8] mb-5">Create your first institutional trade signal</p>
            <button onClick={() => handleOpenModal()} className="btn btn-gold">
              Create Trade
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="gcc-modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="gold-card p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-white">
                {editingTrade ? 'Edit Trade' : 'Create New Trade'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-[#94A3B8] hover:text-[#FFD700] p-1">
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {!editingTrade && signals.length > 0 && (
              <div className="mb-6 p-4 gcc-well border-[#D4AF37]/30">
                <div className="flex items-center mb-3">
                  <SparklesIcon className="w-5 h-5 text-[#FFD700] mr-2" />
                  <h3 className="metric-label">Quick Select from Scanner Signals</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {signals.slice(0, 4).map((signal) => (
                    <button
                      key={signal.id}
                      type="button"
                      onClick={() => populateFromSignal(signal)}
                      className="p-3 bg-[#13224B]/70 hover:bg-[#D4AF37]/10 border border-[#D4AF37]/20 hover:border-[#D4AF37] rounded-lg text-left transition-all text-sm"
                    >
                      <div className="font-extrabold text-white">{signal.pair}</div>
                      <div className="text-xs text-[#94A3B8] font-mono">
                        {signal.signalType.toUpperCase()} @ {parseFloat(signal.entry).toFixed(2)}
                      </div>
                      <div className="text-xs text-[#E5B83B] font-semibold mt-0.5">
                        {signal.strategyName}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Asset / Pair</label>
                  <input
                    type="text"
                    value={formData.asset}
                    onChange={(e) => setFormData({ ...formData, asset: e.target.value })}
                    className="input"
                    placeholder="EURUSD or BTCUSD"
                    required
                  />
                </div>

                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input"
                  >
                    <option value="forex">Forex</option>
                    <option value="crypto">Crypto</option>
                    <option value="indices">Indices</option>
                    <option value="commodities">Commodities</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Direction</label>
                  <select
                    value={formData.direction}
                    onChange={(e) => setFormData({ ...formData, direction: e.target.value })}
                    className="input"
                  >
                    <option value="buy">Buy</option>
                    <option value="sell">Sell</option>
                  </select>
                </div>

                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Timeframe</label>
                  <select
                    value={formData.timeframe}
                    onChange={(e) => setFormData({ ...formData, timeframe: e.target.value })}
                    className="input"
                  >
                    <option value="15m">15m (15 Minutes)</option>
                    <option value="1h">1h (1 Hour)</option>
                    <option value="4h">4h (4 Hours)</option>
                    <option value="1d">1d (Daily)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Entry Price</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.entry}
                    onChange={(e) => setFormData({ ...formData, entry: e.target.value })}
                    className="input font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Stop Loss</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.stopLoss}
                    onChange={(e) => setFormData({ ...formData, stopLoss: e.target.value })}
                    className="input font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Take Profit 1</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.takeProfit}
                    onChange={(e) => setFormData({ ...formData, takeProfit: e.target.value })}
                    className="input font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Take Profit 2 (Optional)</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.takeProfit2}
                    onChange={(e) => setFormData({ ...formData, takeProfit2: e.target.value })}
                    className="input font-mono"
                  />
                </div>

                <div>
                  <label className="block metric-label !text-[10px] mb-1.5">Take Profit 3 (Optional)</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.takeProfit3}
                    onChange={(e) => setFormData({ ...formData, takeProfit3: e.target.value })}
                    className="input font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block metric-label !text-[10px] mb-1.5">Notes (Optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input"
                  rows="3"
                  placeholder="Add trade analysis or reasoning..."
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isVisible"
                  checked={formData.isVisible}
                  onChange={(e) => setFormData({ ...formData, isVisible: e.target.checked })}
                  className="w-4 h-4 text-[#D4AF37] bg-[#091124] border-[#D4AF37]/40 rounded focus:ring-[#D4AF37]"
                />
                <label htmlFor="isVisible" className="ml-2 text-sm text-[#E2E8F0]">
                  Visible to users
                </label>
              </div>

              <div className="flex space-x-3 pt-4">
                <button type="submit" className="btn btn-gold flex-1">
                  {editingTrade ? 'Update Trade' : 'Create Trade'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary flex-1">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TradeManagement;
