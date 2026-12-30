import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { toast } from 'react-hot-toast';
import { SignalIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const Trades = () => {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');

  useEffect(() => {
    fetchTrades();
  }, [filter]);

  const fetchTrades = async () => {
    try {
      const response = await api.get(`/trades?status=${filter}`);
      setTrades(response.data.trades);
    } catch (error) {
      toast.error('Failed to fetch trades');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: 'badge badge-green',
      closed: 'badge badge-cobalt',
      cancelled: 'badge badge-red'
    };
    return badges[status] || 'badge badge-secondary';
  };

  const getResultBadge = (result) => {
    const badges = {
      win: 'badge badge-green',
      loss: 'badge badge-red',
      breakeven: 'badge badge-gold',
      pending: 'badge badge-cobalt'
    };
    return badges[result] || 'badge badge-secondary';
  };

  return (
    <div className="space-y-6 slide-in">
      <div className="pb-5 border-b border-[#D4AF37]/20">
        <p className="metric-label mb-1">Educator Calls</p>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Trade Signals</h1>
        <p className="text-[#94A3B8] text-sm mt-1">Professional trade ideas curated by our educators</p>
      </div>

      {/* Filter Tabs */}
      <div className="tab-group">
        {['active', 'closed', 'all'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status === 'all' ? '' : status)}
            className={`tab-pill ${
              filter === (status === 'all' ? '' : status) ? 'tab-pill-active' : ''
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Trades List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700]" />
          <p className="mt-4 text-[#94A3B8]">Loading trades...</p>
        </div>
      ) : trades.length === 0 ? (
        <div className="card p-12 text-center">
          <SignalIcon className="w-14 h-14 text-[#E5B83B] mx-auto mb-4 opacity-80" />
          <h3 className="text-xl font-extrabold text-white mb-2">No Trades Found</h3>
          <p className="text-[#94A3B8]">Check back later for new trade signals</p>
        </div>
      ) : (
        <div className="space-y-4">
          {trades.map((trade) => (
            <div key={trade.id} className="card card-interactive p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-2xl font-extrabold text-white">{trade.asset}</h3>
                    <span className={`badge ${trade.direction === 'buy' ? 'badge-green' : 'badge-red'}`}>
                      {trade.direction.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center text-xs text-[#94A3B8]">
                    <UserCircleIcon className="w-4 h-4 mr-1 text-[#E5B83B]" />
                    <span className="text-[#E2E8F0] font-semibold">
                      {trade.educator?.firstName} {trade.educator?.lastName}
                    </span>
                    <span className="mx-2">&bull;</span>
                    <span className="font-mono">{format(new Date(trade.createdAt), 'MMM dd, yyyy HH:mm')}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <span className={getStatusBadge(trade.status)}>
                    {trade.status}
                  </span>
                  {trade.result && (
                    <span className={getResultBadge(trade.result)}>
                      {trade.result}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 gcc-well p-4">
                <div>
                  <p className="metric-label !text-[10px] mb-1">Entry Price</p>
                  <p className="text-lg font-extrabold text-white font-mono tabular-nums">{parseFloat(trade.entry).toFixed(5)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#F87171] font-bold uppercase tracking-wider mb-1">Stop Loss</p>
                  <p className="text-lg font-extrabold text-[#F87171] font-mono tabular-nums">{parseFloat(trade.stopLoss).toFixed(5)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#34D399] font-bold uppercase tracking-wider mb-1">Take Profit</p>
                  <p className="text-lg font-extrabold text-[#34D399] font-mono tabular-nums">{parseFloat(trade.takeProfit).toFixed(5)}</p>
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
                <div className="pt-4 border-t border-[#D4AF37]/15">
                  <p className="text-sm text-[#E2E8F0]">{trade.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Trades;
