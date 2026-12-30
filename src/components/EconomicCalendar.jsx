import React, { useState } from 'react';

const EconomicCalendar = ({ events, loading }) => {
  const [filter, setFilter] = useState('all');
  const [currencyFilter, setCurrencyFilter] = useState('all');

  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD'];

  if (loading) {
    return (
      <div className="card p-6 animate-pulse">
        <div className="h-6 bg-[#1B3D8A]/40 rounded w-48 mb-4" />
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-[#091124]/60 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const filteredEvents = events?.filter((event) => {
    if (filter !== 'all' && event.impact !== filter) return false;
    if (currencyFilter !== 'all' && event.currency !== currencyFilter) return false;
    return true;
  }) || [];

  const getImpactColor = (impact) => {
    switch (impact) {
      case 'high': return 'bg-[#EF4444]';
      case 'medium': return 'bg-[#FFD700]';
      default: return 'bg-[#10B981]';
    }
  };

  const getImpactBadgeClass = (impact) => {
    switch (impact) {
      case 'high': return 'badge badge-red';
      case 'medium': return 'badge badge-gold';
      default: return 'badge badge-green';
    }
  };

  const getCurrencyFlag = (currency) => {
    const flags = {
      USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', JPY: '🇯🇵',
      AUD: '🇦🇺', CAD: '🇨🇦', CHF: '🇨🇭', NZD: '🇳🇿', CNY: '🇨🇳'
    };
    return flags[currency] || '🏳️';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const isToday = (dateString) => {
    const today = new Date().toISOString().split('T')[0];
    return dateString === today;
  };

  return (
    <div className="card p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div>
          <p className="metric-label mb-1">Macro Schedule</p>
          <h2 className="text-xl font-extrabold text-white flex items-center">
            <span className="mr-2">📅</span>
            Economic Calendar
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="input !w-auto !py-1.5 !px-3 text-sm"
          >
            <option value="all">All Impact</option>
            <option value="high">🔴 High Impact</option>
            <option value="medium">🟡 Medium Impact</option>
            <option value="low">🟢 Low Impact</option>
          </select>

          <select
            value={currencyFilter}
            onChange={(e) => setCurrencyFilter(e.target.value)}
            className="input !w-auto !py-1.5 !px-3 text-sm"
          >
            <option value="all">All Currencies</option>
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {getCurrencyFlag(currency)} {currency}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-[#94A3B8]">No events match your filters</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEvents.map((event, index) => (
            <div
              key={event.id || index}
              className={`p-4 rounded-xl border transition-all hover:border-[#D4AF37]/45 ${
                isToday(event.date)
                  ? 'bg-[#D4AF37]/[0.08] border-[#D4AF37]/35'
                  : 'gcc-well'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2 mb-2">
                    <span className="text-lg">{getCurrencyFlag(event.currency)}</span>
                    <span className="font-bold text-white text-sm">{event.currency}</span>
                    <span className={getImpactBadgeClass(event.impact)}>
                      {event.impact.toUpperCase()}
                    </span>
                    {isToday(event.date) && (
                      <span className="badge badge-gold">TODAY</span>
                    )}
                  </div>
                  <h3 className="font-semibold text-white truncate">{event.title}</h3>
                  <div className="flex items-center space-x-4 mt-1 text-xs text-[#94A3B8]">
                    <span>{formatDate(event.date)}</span>
                    <span>{event.time}</span>
                  </div>
                </div>

                <div className="flex space-x-4 text-sm">
                  <div className="text-center min-w-[60px]">
                    <div className="text-[#94A3B8] text-[10px] uppercase tracking-wider font-bold">Forecast</div>
                    <div className="text-[#E5B83B] font-mono font-semibold">{event.forecast}</div>
                  </div>
                  <div className="text-center min-w-[60px]">
                    <div className="text-[#94A3B8] text-[10px] uppercase tracking-wider font-bold">Previous</div>
                    <div className="text-[#E2E8F0] font-mono">{event.previous}</div>
                  </div>
                  <div className="text-center min-w-[60px]">
                    <div className="text-[#94A3B8] text-[10px] uppercase tracking-wider font-bold">Actual</div>
                    <div className={`font-mono font-bold ${
                      event.actual !== '-' && event.actual !== event.forecast
                        ? parseFloat(event.actual) > parseFloat(event.forecast)
                          ? 'text-[#34D399]'
                          : 'text-[#F87171]'
                        : 'text-[#94A3B8]'
                    }`}>
                      {event.actual}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${getImpactColor(event.impact)}`} />
                <div className="flex-1 h-1 bg-[#091124]/80 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getImpactColor(event.impact)} opacity-65`}
                    style={{ width: event.impact === 'high' ? '100%' : event.impact === 'medium' ? '60%' : '30%' }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 pt-4 border-t border-[#D4AF37]/15">
        <div className="flex items-center justify-center space-x-6 text-xs text-[#94A3B8]">
          <div className="flex items-center space-x-1.5">
            <div className="w-2 h-2 rounded-full bg-[#EF4444]" />
            <span>High Impact</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="w-2 h-2 rounded-full bg-[#FFD700]" />
            <span>Medium Impact</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span>Low Impact</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EconomicCalendar;
