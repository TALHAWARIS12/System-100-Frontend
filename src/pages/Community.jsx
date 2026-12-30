import React, { useState, useEffect, useRef } from 'react';
import api from '../utils/api';
import useWebSocket from '../hooks/useWebSocket';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import StatusBadge from '../components/StatusBadge';

const Community = () => {
  const { user } = useAuthStore();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);
  const { on, off, emit, joinRoom, leaveRoom, connected } = useWebSocket();

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await api.get('/chat/rooms');
        setRooms(res.data.rooms);
        if (res.data.rooms.length > 0) {
          setActiveRoom(res.data.rooms[0]);
        }
      } catch (error) {
        console.error('Fetch rooms error:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  useEffect(() => {
    if (!activeRoom) return;

    const fetchMessages = async () => {
      try {
        const res = await api.get(`/chat/rooms/${activeRoom.id}/messages?limit=50`);
        setMessages(res.data.messages);
        scrollToBottom();
      } catch (error) {
        console.error('Fetch messages error:', error);
      }
    };

    fetchMessages();
    joinRoom(activeRoom.id);

    return () => {
      if (activeRoom) leaveRoom(activeRoom.id);
    };
  }, [activeRoom?.id]);

  useEffect(() => {
    on('chat:newMessage', (msg) => {
      if (msg.roomId === activeRoom?.id) {
        setMessages((prev) => [...prev, msg]);
        scrollToBottom();
      }
    });

    on('chat:typing', (data) => {
      if (data.isTyping) {
        setTypingUsers((prev) => [...prev.filter((u) => u.userId !== data.userId), data]);
      } else {
        setTypingUsers((prev) => prev.filter((u) => u.userId !== data.userId));
      }
    });

    return () => {
      off('chat:newMessage');
      off('chat:typing');
    };
  }, [activeRoom?.id]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeRoom) return;

    try {
      const res = await api.post(`/chat/rooms/${activeRoom.id}/messages`, {
        content: newMessage.trim()
      });

      emit('chat:message', {
        ...res.data.message,
        roomId: activeRoom.id
      });

      setNewMessage('');
      emit('chat:typing', { roomId: activeRoom.id, isTyping: false });
    } catch (error) {
      console.error('Send message error:', error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeRoom) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const uploadRes = await api.post('/chat/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const { url, type, name } = uploadRes.data.file;
      const msgContent = type === 'image' ? `[Image: ${name}]` : `[File: ${name}]`;

      const res = await api.post(`/chat/rooms/${activeRoom.id}/messages`, {
        content: msgContent,
        messageType: type,
        fileUrl: url
      });

      emit('chat:message', {
        ...res.data.message,
        roomId: activeRoom.id
      });
    } catch (error) {
      console.error('File upload error:', error);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);

    if (activeRoom) {
      emit('chat:typing', { roomId: activeRoom.id, isTyping: true });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        emit('chat:typing', { roomId: activeRoom.id, isTyping: false });
      }, 2000);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;

    try {
      await api.delete(`/chat/messages/${messageId}`);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, isDeleted: true, content: '[Message deleted]' } : msg
        )
      );
      toast.success('Message deleted');
    } catch (error) {
      console.error('Delete message error:', error);
      toast.error('Failed to delete message');
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'text-[#FFD700]';
      case 'educator': return 'text-[#34D399]';
      default: return 'text-[#E5B83B]';
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin': return 'badge badge-gold';
      case 'educator': return 'badge badge-green';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-[#D4AF37]/25 border-t-[#FFD700] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="slide-in space-y-6">
      <div className="flex items-center justify-between pb-5 border-b border-[#D4AF37]/20">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden btn btn-ghost p-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div>
            <p className="metric-label mb-1">Members Floor</p>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Community</h1>
            <p className="text-[#94A3B8] text-sm mt-1">Private institutional trading discussion rooms</p>
          </div>
        </div>
        <StatusBadge variant={connected ? 'live' : 'danger'} pulse={connected}>
          {connected ? 'CONNECTED' : 'RECONNECTING...'}
        </StatusBadge>
      </div>

      <div className="flex gap-4 h-[calc(100vh-210px)] min-h-[460px]">
        {sidebarOpen && (
          <div className="fixed inset-0 bg-[#060B18]/75 z-40 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Room List */}
        <div className={`
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:relative
          fixed left-0 top-0 bottom-0 z-50 md:z-auto
          w-64 flex-shrink-0 card p-0 overflow-hidden flex flex-col
          transition-transform duration-300 ease-in-out
        `}>
          <div className="p-4 border-b border-[#D4AF37]/20 flex items-center justify-between bg-[#091124]/45">
            <h3 className="metric-label">Channels</h3>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden text-[#94A3B8] hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
            {rooms.map((room) => {
              const isActive = activeRoom?.id === room.id;
              return (
                <button
                  key={room.id}
                  onClick={() => { setActiveRoom(room); setSidebarOpen(false); }}
                  className={`w-full text-left px-3 py-3 rounded-[10px] transition-all border ${
                    isActive
                      ? 'bg-[#D4AF37]/[0.10] text-[#FFD700] border-[#D4AF37] shadow-[0_0_14px_rgba(212,175,55,0.16)]'
                      : 'text-[#94A3B8] hover:bg-[#1B3D8A]/25 hover:text-white border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-lg font-bold ${isActive ? 'text-[#FFD700]' : 'text-[#E5B83B]'}`}>#</span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{room.name}</p>
                      {room.description && (
                        <p className="text-[11px] text-[#94A3B8] truncate">{room.description}</p>
                      )}
                    </div>
                  </div>
                  {room.requiredTier && room.requiredTier !== 'none' && (
                    <span className="text-[10px] uppercase tracking-wider text-[#E5B83B] ml-6 font-bold">
                      {room.requiredTier}+
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 card p-0 overflow-hidden flex flex-col">
          {activeRoom ? (
            <>
              <div className="p-4 border-b border-[#D4AF37]/20 bg-[#091124]/45 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold text-white">#{activeRoom.name}</h3>
                  <p className="text-xs text-[#94A3B8]">{activeRoom.description}</p>
                </div>
                {activeRoom.pinnedMessage && (
                  <div className="text-xs text-[#FFD700] bg-[#D4AF37]/12 px-3 py-1.5 rounded-lg border border-[#D4AF37]/30">
                    📌 {activeRoom.pinnedMessage.substring(0, 50)}...
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-[#94A3B8]">
                    <span className="text-4xl mb-2">💬</span>
                    <p className="font-bold text-white">No messages yet</p>
                    <p className="text-sm">Be the first to start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div key={msg.id || idx} className={`flex gap-3 group ${msg.isDeleted ? 'opacity-50' : ''}`}>
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-extrabold flex-shrink-0 border ${
                        msg.sender?.role === 'admin'
                          ? 'bg-[#D4AF37]/15 text-[#FFD700] border-[#D4AF37]/40'
                          : msg.sender?.role === 'educator'
                          ? 'bg-[#10B981]/15 text-[#34D399] border-[#10B981]/40'
                          : 'bg-[#1B3D8A]/45 text-[#E5B83B] border-[#D4AF37]/25'
                      }`}>
                        {(msg.sender?.firstName || '?')[0].toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1 justify-between">
                          <div className="flex items-center flex-wrap gap-2">
                            <span className={`text-sm font-bold ${getRoleColor(msg.sender?.role)}`}>
                              {msg.sender?.firstName} {msg.sender?.lastName}
                            </span>
                            {msg.sender?.role !== 'client' && (
                              <span className={`!text-[9px] !px-2 !py-0.5 ${getRoleBadge(msg.sender?.role)}`}>
                                {msg.sender?.role}
                              </span>
                            )}
                            <span className="text-[11px] text-[#94A3B8] font-mono">
                              {new Date(msg.createdAt || msg.timestamp).toLocaleTimeString()}
                            </span>
                            {msg.isPinned && <span className="text-[11px] text-[#FFD700]">📌</span>}
                          </div>
                          {user?.role === 'admin' && (
                            <button
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="invisible group-hover:visible text-xs px-2 py-1 rounded bg-[#EF4444]/15 hover:bg-[#EF4444]/25 text-[#F87171] transition-colors"
                              title="Delete message"
                            >
                              🗑️ Delete
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-[#E2E8F0] break-words">
                          {msg.messageType === 'image' && msg.fileUrl ? (
                            <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer">
                              <img src={msg.fileUrl} alt="uploaded" className="max-w-[300px] max-h-[200px] rounded-lg mt-1 border border-[#D4AF37]/25" />
                            </a>
                          ) : msg.messageType === 'file' && msg.fileUrl ? (
                            <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-3 py-2 gcc-well hover:border-[#D4AF37]/45 transition-colors mt-1">
                              <svg className="w-4 h-4 text-[#E5B83B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              <span className="text-sm text-[#E5B83B]">{msg.content}</span>
                            </a>
                          ) : (
                            msg.content
                          )}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {typingUsers.length > 0 && (
                <div className="px-4 py-1 text-xs text-[#E5B83B] italic">
                  {typingUsers.map((u) => u.firstName).join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
                </div>
              )}

              <form onSubmit={handleSend} className="p-4 border-t border-[#D4AF37]/20 bg-[#091124]/45">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={handleTyping}
                    placeholder={`Message #${activeRoom.name}...`}
                    className="input flex-1"
                    maxLength={2000}
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="btn btn-secondary px-3"
                    title="Upload file"
                  >
                    {uploading ? (
                      <svg className="w-5 h-5 animate-spin text-[#E5B83B]" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-[#E5B83B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="btn btn-gold px-6"
                  >
                    Send
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-[#94A3B8]">
              <p>Select a channel to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Community;
