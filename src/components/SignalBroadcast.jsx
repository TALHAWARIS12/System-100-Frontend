import React, { useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import {
  BellAlertIcon,
  PaperAirplaneIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const SignalBroadcast = ({ onClose }) => {
  const [formData, setFormData] = useState({
    pair: 'EURUSD',
    signalType: 'buy',
    timeframe: 'H1',
    entryPrice: '',
    stopLoss: '',
    takeProfit: '',
    confidence: 'medium',
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  const pairs = [
    'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD',
    'EURGBP', 'EURJPY', 'GBPJPY', 'AUDJPY', 'CADJPY', 'CHFJPY', 'NZDJPY',
    'EURAUD', 'EURCAD', 'EURCHF', 'GBPAUD', 'GBPCAD', 'GBPCHF'
  ];

  const timeframes = ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.pair || !formData.signalType) {
      toast.error('Pair and signal type are required');
      return;
    }

    try {
      setLoading(true);

      const response = await api.post('/signals/broadcast', {
        ...formData,
        entryPrice: formData.entryPrice ? parseFloat(formData.entryPrice) : null,
        stopLoss: formData.stopLoss ? parseFloat(formData.stopLoss) : null,
        takeProfit: formData.takeProfit ? parseFloat(formData.takeProfit) : null
      });

      toast.success(response.data.message || 'Signal broadcast successfully!');

      setFormData({
        pair: 'EURUSD',
        signalType: 'buy',
        timeframe: 'H1',
        entryPrice: '',
        stopLoss: '',
        takeProfit: '',
        confidence: 'medium',
        notes: ''
      });

      if (onClose) onClose();
    } catch (error) {
      console.error('Broadcast error:', error);
      toast.error(error.response?.data?.message || 'Failed to broadcast signal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gold-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-[#D4AF37]/12 border border-[#D4AF37]/35 rounded-xl">
            <BellAlertIcon className="w-6 h-6 text-[#FFD700]" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white tracking-tight">Broadcast Signal</h2>
            <p className="text-sm text-[#94A3B8]">Send real-time trading signal to all subscribers</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 text-[#94A3B8] hover:text-white hover:bg-[#D4AF37]/10 rounded-lg transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pair */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-1.5">
              Currency Pair *
            </label>
            <select
              name="pair"
              value={formData.pair}
              onChange={handleChange}
              className="input"
              required
            >
              {pairs.map((pair) => (
                <option key={pair} value={pair}>{pair}</option>
              ))}
            </select>
          </div>

          {/* Signal Type */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-1.5">
              Signal Type *
            </label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, signalType: 'buy' }))}
                className={`flex-1 py-2.5 rounded-lg font-extrabold text-xs uppercase tracking-wider border transition-all ${
                  formData.signalType === 'buy'
                    ? 'bg-[#10B981]/20 text-[#34D399] border-[#10B981] shadow-[0_0_16px_rgba(16,185,129,0.25)]'
                    : 'bg-[#091124]/60 text-[#94A3B8] border-[#D4AF37]/20 hover:text-white'
                }`}
              >
                BUY
              </button>
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, signalType: 'sell' }))}
                className={`flex-1 py-2.5 rounded-lg font-extrabold text-xs uppercase tracking-wider border transition-all ${
                  formData.signalType === 'sell'
                    ? 'bg-[#EF4444]/20 text-[#F87171] border-[#EF4444] shadow-[0_0_16px_rgba(239,68,68,0.25)]'
                    : 'bg-[#091124]/60 text-[#94A3B8] border-[#D4AF37]/20 hover:text-white'
                }`}
              >
                SELL
              </button>
            </div>
          </div>

          {/* Timeframe */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-1.5">
              Timeframe
            </label>
            <select
              name="timeframe"
              value={formData.timeframe}
              onChange={handleChange}
              className="input"
            >
              {timeframes.map((tf) => (
                <option key={tf} value={tf}>{tf}</option>
              ))}
            </select>
          </div>

          {/* Confidence */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-1.5">
              Confidence Level
            </label>
            <select
              name="confidence"
              value={formData.confidence}
              onChange={handleChange}
              className="input"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Entry Price */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-1.5">
              Entry Price
            </label>
            <input
              type="number"
              name="entryPrice"
              value={formData.entryPrice}
              onChange={handleChange}
              step="0.00001"
              placeholder="e.g., 1.08500"
              className="input font-mono"
            />
          </div>

          {/* Stop Loss */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-1.5">
              Stop Loss
            </label>
            <input
              type="number"
              name="stopLoss"
              value={formData.stopLoss}
              onChange={handleChange}
              step="0.00001"
              placeholder="e.g., 1.08200"
              className="input font-mono"
            />
          </div>

          {/* Take Profit */}
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-1.5">
              Take Profit
            </label>
            <input
              type="number"
              name="takeProfit"
              value={formData.takeProfit}
              onChange={handleChange}
              step="0.00001"
              placeholder="e.g., 1.09000"
              className="input font-mono"
            />
          </div>

          {/* Notes */}
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-[0.1em] text-[#E5B83B] mb-1.5">
              Notes / Analysis
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              placeholder="Add any additional analysis or notes for this signal..."
              className="input resize-none"
            />
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 gcc-well">
          <p className="metric-label mb-2">Signal Preview</p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-lg font-extrabold text-white">{formData.pair}</span>
            <span className={`badge ${formData.signalType === 'buy' ? 'badge-green' : 'badge-red'}`}>
              {formData.signalType.toUpperCase()}
            </span>
            <span className="badge badge-cobalt">{formData.timeframe}</span>
            <span className={`badge ${
              formData.confidence === 'high'
                ? 'badge-green'
                : formData.confidence === 'medium'
                ? 'badge-gold'
                : 'badge-secondary'
            }`}>
              {formData.confidence} confidence
            </span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full btn btn-gold py-3 flex items-center justify-center space-x-2"
        >
          <PaperAirplaneIcon className="w-5 h-5" />
          <span>{loading ? 'Broadcasting...' : 'Broadcast Signal'}</span>
        </button>
      </form>
    </div>
  );
};

export default SignalBroadcast;
