import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import useWebSocket from '../hooks/useWebSocket';
import api from '../utils/api';

const NotificationBell = ({ size = 'md', showDot = true, align = 'right' }) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);
  const dropdownRef = useRef(null);
  const { on, off } = useWebSocket();

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const panelWidth = 320;
    const margin = 12;
    let left = align === 'left' ? rect.left : rect.right - panelWidth;
    if (left + panelWidth > window.innerWidth - margin) {
      left = window.innerWidth - panelWidth - margin;
    }
    if (left < margin) {
      left = margin;
    }
    setMenuPos({
      top: rect.bottom + 8,
      left,
    });
  }, [align]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    on('notification', (notif) => {
      setNotifications((prev) => [notif, ...prev].slice(0, 50));
      setUnreadCount((prev) => prev + 1);
    });
    return () => off('notification');
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleReposition = () => updatePosition();
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open, updatePosition]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications?limit=20');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      console.error('Notifications fetch error:', err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'signal': return '📡';
      case 'trade': return '📈';
      case 'calendar': return '📅';
      case 'system': return '⚙️';
      case 'announcement': return '📢';
      case 'subscription': return '💳';
      case 'referral': return '🔗';
      default: return '🔔';
    }
  };

  const getTimeAgo = (date) => {
    const diff = (Date.now() - new Date(date).getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const isCompact = size === 'sm';

  return (
    <div className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={open}
        className={`relative rounded-full transition-all border flex items-center justify-center ${
          isCompact ? 'p-1.5' : 'p-2 bg-[#091124]/70'
        } ${
          open
            ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#FFD700] shadow-[0_0_14px_rgba(212,175,55,0.28)]'
            : isCompact
            ? 'border-[#D4AF37]/25 bg-[#D4AF37]/[0.06] text-[#E5B83B] hover:text-[#FFD700] hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/14'
            : 'border-[#D4AF37]/30 text-[#E5B83B] hover:text-[#FFD700] hover:border-[#D4AF37] hover:bg-[#D4AF37]/12'
        }`}
      >
        <svg
          className={isCompact ? 'w-4 h-4' : 'w-[18px] h-[18px]'}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {unreadCount > 0 ? (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-[#EF4444] text-white text-[9px] font-extrabold rounded-full flex items-center justify-center shadow-[0_0_8px_rgba(239,68,68,0.65)]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : showDot ? (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700]" />
        ) : null}
      </button>

      {open &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{ top: `${menuPos.top}px`, left: `${menuPos.left}px` }}
            className="fixed w-80 max-h-96 bg-[#13224B]/95 backdrop-blur-[16px] border border-[#D4AF37]/35 rounded-[12px] shadow-[0_14px_40px_rgba(6,11,24,0.82),0_0_16px_rgba(212,175,55,0.18)] overflow-hidden z-[100]"
          >
            <div className="p-3.5 border-b border-[#D4AF37]/20 flex items-center justify-between bg-[#091124]/55">
              <h4 className="text-xs font-extrabold text-[#E5B83B] uppercase tracking-[0.12em]">
                Notifications
              </h4>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="text-[11px] text-[#FFD700] hover:underline font-bold uppercase tracking-wider"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="overflow-y-auto max-h-80">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-[#94A3B8]">
                  <span className="text-2xl block mb-1.5">🔔</span>
                  <p className="text-xs font-medium">No notifications yet</p>
                </div>
              ) : (
                notifications.map((notif, i) => (
                  <div
                    key={notif.id || i}
                    onClick={() => !notif.isRead && markAsRead(notif.id)}
                    className={`p-3.5 border-b border-[#D4AF37]/10 hover:bg-[#D4AF37]/[0.06] cursor-pointer transition-all ${
                      !notif.isRead ? 'bg-[#D4AF37]/[0.08]' : ''
                    }`}
                  >
                    <div className="flex gap-2.5">
                      <span className="text-lg flex-shrink-0">{getIcon(notif.type)}</span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-bold truncate ${notif.isRead ? 'text-[#94A3B8]' : 'text-white'}`}>
                          {notif.title}
                        </p>
                        <p className="text-[11px] text-[#CBD5E1] line-clamp-2 mt-0.5">{notif.message}</p>
                        <p className="text-[10px] text-[#94A3B8] mt-1">{getTimeAgo(notif.createdAt)}</p>
                      </div>
                      {!notif.isRead && (
                        <div className="w-2 h-2 bg-[#FFD700] rounded-full flex-shrink-0 mt-1.5 shadow-[0_0_8px_#FFD700]" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default NotificationBell;
