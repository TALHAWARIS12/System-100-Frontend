import React from 'react';

const FALLBACK_STRENGTH = {
  timestamp: new Date().toISOString(),
  currencies: [
    { currency: 'JPY', strength: 100.0, trend: 'bullish' },
    { currency: 'EUR', strength: 79.4, trend: 'bullish' },
    { currency: 'AUD', strength: 50.5, trend: 'neutral' },
    { currency: 'NZD', strength: 50.5, trend: 'neutral' },
    { currency: 'CAD', strength: 50.2, trend: 'neutral' },
    { currency: 'CHF', strength: 50.2, trend: 'neutral' },
    { currency: 'GBP', strength: 46.8, trend: 'bearish' },
    { currency: 'USD', strength: 38.4, trend: 'bearish' },
  ],
};

const CurrencyStrengthMeter = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="gold-card p-6 animate-pulse">
        <div className="h-6 bg-[#1B3D8A]/45 rounded w-52 mb-5" />
        <div className="space-y-3.5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-11 bg-[#091124]/60 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const resolvedData = data?.currencies?.length ? data : FALLBACK_STRENGTH;
  const sortedCurrencies = [...resolvedData.currencies].sort(
    (a, b) => Number(b.strength || 0) - Number(a.strength || 0)
  );

  const getTrendIcon = (trend) => {
    if (trend === 'bullish') return '↗';
    if (trend === 'bearish') return '↘';
    return '→';
  };

  const getTrendColor = (trend) => {
    if (trend === 'bullish') return 'text-[#34D399]';
    if (trend === 'bearish') return 'text-[#F87171]';
    return 'text-[#E5B83B]';
  };

  const getCurrencyFlag = (currency) => {
    const flags = {
      USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', JPY: '🇯🇵',
      AUD: '🇦🇺', CAD: '🇨🇦', CHF: '🇨🇭', NZD: '🇳🇿'
    };
    return flags[currency] || '🏳️';
  };

  return (
    <div className="gold-card p-6">
      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          <p className="metric-label mb-1">FX Relative Power</p>
          <h2 className="text-xl font-extrabold text-white tracking-tight">
            Currency Strength Meter
          </h2>
        </div>
        <span className="badge badge-gold !text-[10px] font-mono">
          {new Date(resolvedData.timestamp || Date.now()).toLocaleTimeString()}
        </span>
      </div>

      {/* Glowing Metallic Gold Progress Bars */}
      <div className="space-y-4 mb-6">
        {sortedCurrencies.map((currency, index) => {
          const score = Math.max(0, Math.min(100, Number(currency.strength) || 0));
          const isLeader = score >= 75;
          return (
            <div key={currency.currency} className="group">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg leading-none">{getCurrencyFlag(currency.currency)}</span>
                  <span className="font-extrabold text-sm text-white tracking-wider">
                    {currency.currency}
                  </span>
                  <span className={`text-xs font-extrabold ${getTrendColor(currency.trend)}`}>
                    {getTrendIcon(currency.trend)}
                  </span>
                </div>
                <span
                  className={`font-mono font-extrabold text-sm tabular-nums ${
                    isLeader ? 'text-[#FFD700]' : 'text-white'
                  }`}
                >
                  {score.toFixed(1)}
                </span>
              </div>

              <div className="h-3 bg-[#091124]/80 border border-[rgba(212,175,55,0.22)] rounded-full overflow-hidden p-[1px]">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${score}%`,
                    background: isLeader
                      ? 'linear-gradient(90deg, #A37E1E 0%, #D4AF37 42%, #FFD700 100%)'
                      : 'linear-gradient(90deg, #7C5E14 0%, #A37E1E 45%, #D4AF37 100%)',
                    boxShadow: isLeader
                      ? '0 0 14px rgba(255, 215, 0, 0.45)'
                      : '0 0 10px rgba(212, 175, 55, 0.28)',
                    animationDelay: `${index * 60}ms`
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analysis Summary */}
      {resolvedData.analysis && (
        <div className="border-t border-[#D4AF37]/20 pt-4">
          <h3 className="metric-label mb-2">Institutional Summary</h3>
          <p className="text-[#E2E8F0] text-sm mb-4">{resolvedData.analysis.summary}</p>

          {resolvedData.analysis.opportunities && resolvedData.analysis.opportunities.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="metric-label">Top Pair Divergences</h4>
              {resolvedData.analysis.opportunities.map((opp, index) => (
                <div
                  key={index}
                  className={`p-3.5 rounded-xl border ${
                    opp.confidence === 'high'
                      ? 'bg-[#10B981]/10 border-[#10B981]/35'
                      : 'bg-[#D4AF37]/10 border-[#D4AF37]/35'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-white">{opp.pair}</span>
                    <div className="flex items-center space-x-2">
                      <span className={`badge ${opp.direction === 'buy' ? 'badge-green' : 'badge-red'}`}>
                        {opp.direction.toUpperCase()}
                      </span>
                      <span className={`badge ${opp.confidence === 'high' ? 'badge-green' : 'badge-gold'}`}>
                        {opp.confidence}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#94A3B8]">{opp.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CurrencyStrengthMeter;
