import React, { useState, useEffect, useMemo } from 'react';
import api from '../utils/api';
import useWebSocket from '../hooks/useWebSocket';
import StatusBadge from '../components/StatusBadge';

const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const target = new Date(targetDate);
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft('LIVE');
        setIsUrgent(false);
        return;
      }

      const hours = Math.floor(diff / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      if (hours > 24) {
        const days = Math.floor(hours / 24);
        setTimeLeft(`${days}d ${hours % 24}h`);
        setIsUrgent(false);
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes.toString().padStart(2, '0')}m`);
        setIsUrgent(hours < 1);
      } else {
        setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
        setIsUrgent(minutes < 15);
      }
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (!timeLeft) return null;

  if (timeLeft === 'LIVE') {
    return <StatusBadge variant="live">LIVE</StatusBadge>;
  }

  return (
    <span className={`badge font-mono ${isUrgent ? 'badge-red animate-pulse' : 'badge-gold'}`}>
      ⏳ {timeLeft}
    </span>
  );
};

const EconomicCalendar = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('today');
  const [impactFilter, setImpactFilter] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState('');
  const { on, off } = useWebSocket();

  useEffect(() => {
    fetchEvents();
  }, [dateFilter, impactFilter, currencyFilter]);

  useEffect(() => {
    on('calendar:alert', (event) => {
      setEvents((prev) => {
        const idx = prev.findIndex((e) => e.id === event.id || (e.title === event.title && e.date === event.date));
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], isImminent: true };
          return updated;
        }
        return prev;
      });
    });
    return () => off('calendar:alert');
  }, []);

  const fetchEvents = async () => {
    try {
      const params = new URLSearchParams();
      if (dateFilter === 'today') {
        const today = new Date().toISOString().split('T')[0];
        params.append('startDate', today);
        params.append('endDate', today);
      } else if (dateFilter === 'week') {
        const start = new Date();
        const end = new Date();
        end.setDate(end.getDate() + 7);
        params.append('startDate', start.toISOString().split('T')[0]);
        params.append('endDate', end.toISOString().split('T')[0]);
      }
      if (impactFilter) params.append('impact', impactFilter);
      if (currencyFilter) params.append('currency', currencyFilter);

      const res = await api.get(`/calendar/events?${params}`);
      setEvents(res.data.events || []);
    } catch (err) {
      console.error('Calendar fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const impactColor = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'high': return { badge: 'badge-red', border: 'border-[#EF4444]/35', dot: 'bg-[#EF4444]' };
      case 'medium': return { badge: 'badge-gold', border: 'border-[#D4AF37]/35', dot: 'bg-[#FFD700]' };
      case 'low': return { badge: 'badge-green', border: 'border-[#10B981]/30', dot: 'bg-[#10B981]' };
      default: return { badge: 'badge-secondary', border: 'border-[#D4AF37]/20', dot: 'bg-[#94A3B8]' };
    }
  };

  const currencies = useMemo(() => {
    const set = new Set(events.map((e) => e.currency).filter(Boolean));
    return Array.from(set).sort();
  }, [events]);

  const groupedByDate = useMemo(() => {
    const groups = {};
    events.forEach((e) => {
      const date = e.date
        ? new Date(e.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
        : 'Unknown';
      if (!groups[date]) groups[date] = [];
      groups[date].push(e);
    });
    return groups;
  }, [events]);

  const TimelineBar = () => {
    const now = new Date();
    const hours = now.getHours() + now.getMinutes() / 60;
    const pct = (hours / 24) * 100;

    const todayEvents = events.filter((e) => {
      if (!e.date) return false;
      const d = new Date(e.date);
      return d.toDateString() === now.toDateString();
    });

    return (
      <div className="card p-6">
        <h3 className="metric-label mb-4">Today&apos;s Global Session Timeline</h3>
        <div className="relative h-16">
          <div className="absolute inset-x-0 top-0 flex justify-between px-2">
            {[0, 4, 8, 12, 16, 20, 24].map((h) => (
              <span key={h} className="text-[10px] text-[#94A3B8] font-mono">{h.toString().padStart(2, '0')}:00</span>
            ))}
          </div>
          <div className="absolute left-0 right-0 top-6 h-6 bg-[#091124]/80 rounded-full overflow-hidden border border-[#D4AF37]/20">
            <div
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#1B3D8A]/60 to-[#D4AF37]/25 rounded-full"
              style={{ width: `${pct}%` }}
            />
            <div className="absolute top-0 bottom-0 w-0.5 bg-[#FFD700] shadow-[0_0_8px_#FFD700]" style={{ left: `${pct}%` }}>
              <div className="absolute -top-1 -translate-x-1/2 w-2.5 h-2.5 bg-[#FFD700] rounded-full" />
            </div>
            {todayEvents.map((e, i) => {
              const time = e.time || e.date;
              if (!time) return null;
              const d = new Date(time);
              const h = d.getHours() + d.getMinutes() / 60;
              const p = (h / 24) * 100;
              const ic = impactColor(e.impact);
              return (
                <div
                  key={i}
                  className={`absolute top-1 w-4 h-4 rounded-full ${ic.dot} opacity-80`}
                  style={{ left: `${p}%`, transform: 'translateX(-50%)' }}
                  title={`${e.title} (${e.impact})`}
                />
              );
            })}
          </div>
          <div className="absolute left-0 right-0 top-[54px] flex justify-between text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
            <span>Asia</span>
            <span>London</span>
            <span>New York</span>
            <span>Close</span>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 slide-in">
      <div className="flex items-center justify-between pb-5 border-b border-[#D4AF37]/20">
        <div>
          <p className="metric-label mb-1">Macro Events</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Economic Calendar</h1>
          <p className="text-[#94A3B8] text-sm mt-1">High-impact releases &amp; market-moving macro data</p>
        </div>
        <button onClick={() => { setLoading(true); fetchEvents(); }} className="btn btn-secondary text-xs">
          ↻ Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="tab-group">
            {['today', 'week', 'all'].map((f) => (
              <button
                key={f}
                onClick={() => setDateFilter(f)}
                className={`tab-pill !py-1.5 !px-3 text-xs uppercase ${dateFilter === f ? 'tab-pill-active' : ''}`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="tab-group">
            {['', 'high', 'medium', 'low'].map((f) => (
              <button
                key={f}
                onClick={() => setImpactFilter(f)}
                className={`tab-pill !py-1.5 !px-3 text-xs uppercase ${impactFilter === f ? 'tab-pill-active' : ''}`}
              >
                {f || 'all'}
              </button>
            ))}
          </div>
          {currencies.length > 0 && (
            <select value={currencyFilter} onChange={(e) => setCurrencyFilter(e.target.value)} className="input !w-auto !py-2 text-sm">
              <option value="">All Currencies</option>
              {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
        </div>
      </div>

      {dateFilter === 'today' && <TimelineBar />}

      {/* Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card !p-5 text-center">
          <p className="metric-label !text-[10px] mb-1">Total Events</p>
          <p className="text-3xl font-extrabold text-white metric-value">{events.length}</p>
        </div>
        <div className="stat-card !p-5 text-center border-[#EF4444]/35">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#F87171] mb-1">High Impact</p>
          <p className="text-3xl font-extrabold text-[#F87171] metric-value">
            {events.filter((e) => e.impact?.toLowerCase() === 'high').length}
          </p>
        </div>
        <div className="stat-card !p-5 text-center border-[#D4AF37]/35">
          <p className="metric-label !text-[10px] mb-1">Medium Impact</p>
          <p className="text-3xl font-extrabold text-[#FFD700] metric-value">
            {events.filter((e) => e.impact?.toLowerCase() === 'medium').length}
          </p>
        </div>
      </div>

      {/* Events List */}
      {Object.keys(groupedByDate).length === 0 ? (
        <div className="card p-12 text-center text-[#94A3B8]">
          <span className="text-4xl block mb-3">📅</span>
          <p className="font-bold text-white">No events found</p>
          <p className="text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        Object.entries(groupedByDate).map(([date, evts]) => (
          <div key={date} className="space-y-3">
            <h3 className="metric-label flex items-center gap-2">
              <span className="w-2 h-2 bg-[#FFD700] rounded-full shadow-[0_0_8px_#FFD700]" />
              {date}
            </h3>
            <div className="space-y-2.5">
              {evts.map((evt, i) => {
                const ic = impactColor(evt.impact);
                return (
                  <div
                    key={i}
                    className={`card p-4 ${ic.border} ${evt.isImminent ? 'ring-1 ring-[#EF4444]/60 animate-pulse' : ''}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="flex flex-col items-center w-16 flex-shrink-0">
                          <span className="text-sm font-extrabold text-white font-mono">
                            {evt.time
                              ? new Date(evt.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                              : evt.date
                              ? new Date(evt.date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                              : 'TBD'}
                          </span>
                          {evt.currency && (
                            <span className="text-[10px] font-bold text-[#E5B83B] bg-[#091124]/70 border border-[#D4AF37]/20 px-2 py-0.5 rounded mt-1">
                              {evt.currency}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white truncate">{evt.title || evt.event}</p>
                          {evt.description && <p className="text-xs text-[#94A3B8] truncate">{evt.description}</p>}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
                        {(() => {
                          const eventTime = evt.time || evt.date;
                          const eventDate = eventTime ? new Date(eventTime) : null;
                          if (eventDate && eventDate > new Date()) {
                            return <CountdownTimer targetDate={eventTime} />;
                          }
                          if (eventDate && (new Date() - eventDate < 300000)) {
                            return <StatusBadge variant="live">LIVE</StatusBadge>;
                          }
                          return null;
                        })()}
                        {(evt.actual !== undefined && evt.actual !== null) && (
                          <div className="text-xs font-mono">
                            <span className="text-[#94A3B8]">A: </span>
                            <span className="text-white font-bold">{evt.actual}</span>
                          </div>
                        )}
                        {(evt.forecast !== undefined && evt.forecast !== null) && (
                          <div className="text-xs font-mono">
                            <span className="text-[#94A3B8]">F: </span>
                            <span className="text-[#E5B83B] font-semibold">{evt.forecast}</span>
                          </div>
                        )}
                        {(evt.previous !== undefined && evt.previous !== null) && (
                          <div className="text-xs font-mono">
                            <span className="text-[#94A3B8]">P: </span>
                            <span className="text-[#E2E8F0]">{evt.previous}</span>
                          </div>
                        )}
                        <span className={`badge ${ic.badge}`}>
                          {evt.impact || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default EconomicCalendar;
