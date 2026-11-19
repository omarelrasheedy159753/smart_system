import { useState, useEffect, useRef } from 'react';
import CitizenLayout from '../layouts/CitizenLayout';
import { Search, Phone, MoreHorizontal, Paperclip, Smile, Send, ArrowRight, Edit3, Loader2 } from 'lucide-react';
import { getConversations, getConversationMessages, sendChatMessage } from '../api/messagesApi';

const ROLE_COLORS = {
  provider: 'bg-blue-100 text-blue-700',
  admin: 'bg-emerald-100 text-emerald-700',
};

function formatTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDateHeader(isoString) {
  if (!isoString) return 'TODAY';
  const d = new Date(isoString);
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
}

function getInitials(name) {
  if (!name) return 'CS';
  return name.split(' ').filter(Boolean).map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

export default function Messages() {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 1. Load conversations list on mount
  useEffect(() => {
    let isMounted = true;

    async function loadInitial() {
      try {
        const list = await getConversations();
        if (isMounted) {
          setConversations(list);
          if (list.length > 0 && !activeConvId) {
            setActiveConvId(list[0].conversation_id);
          }
        }
      } catch (err) {
        console.error('Failed to load conversations:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadInitial();

    // Background interval to refresh conversation list every 5s
    const convInterval = setInterval(async () => {
      try {
        const list = await getConversations();
        if (isMounted) setConversations(list);
      } catch {}
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(convInterval);
    };
  }, []);

  // 2. Load active conversation messages + Poll every 3 seconds
  useEffect(() => {
    if (!activeConvId) return;

    let isMounted = true;

    async function loadChat(silent = false) {
      try {
        const data = await getConversationMessages(activeConvId);
        if (isMounted) {
          setActiveConv(data.conversation);
          setMessages(data.messages || []);
          if (!silent) scrollToBottom();
        }
      } catch (err) {
        console.error('Failed to load chat messages:', err);
      }
    }

    loadChat(false);

    // Live Smart Polling every 3s
    const pollInterval = setInterval(() => {
      loadChat(true);
    }, 3000);

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
    };
  }, [activeConvId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  // 3. Handle Send Message
  const handleSend = async (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || !activeConvId || sending) return;

    setInput('');
    setSending(true);

    // Optimistic UI update
    const tempMsg = {
      message_id: 'temp-' + Date.now(),
      conversation_id: activeConvId,
      sender_role: 'citizen',
      message_text: text,
      sent_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempMsg]);

    try {
      const savedMsg = await sendChatMessage(activeConvId, text);
      // Replace temp with saved message from PostgreSQL
      setMessages(prev => prev.map(m => m.message_id === tempMsg.message_id ? savedMsg : m));
    } catch (err) {
      console.error('Failed to send:', err);
    } finally {
      setSending(false);
    }
  };

  // Filter conversations by search input
  const filteredConversations = conversations.filter(c => 
    c.recipient_name?.toLowerCase().includes(search.toLowerCase()) ||
    c.last_message?.toLowerCase().includes(search.toLowerCase())
  );

  const totalUnread = conversations.reduce((acc, c) => acc + (Number(c.unread_count) || 0), 0);

  return (
    <CitizenLayout title="Messages">
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">A conversation away.</h1>
            <p className="text-gray-500 text-sm mt-1">Stay in touch with your providers and city teams.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Connected
            </span>
          </div>
        </div>

        {/* Two column layout */}
        <div className="grid grid-cols-5 gap-4" style={{ height: 'calc(100vh - 220px)' }}>
          {/* Inbox Column */}
          <div className="col-span-2 bg-white border border-gray-100 rounded-xl shadow-sm flex flex-col overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900 text-sm">Inbox</h3>
                {totalUnread > 0 && (
                  <span className="bg-blue-500 text-white text-[10px] font-bold rounded-full px-2 py-0.5">
                    {totalUnread} unread
                  </span>
                )}
              </div>
            </div>

            {/* Search */}
            <div className="px-3 py-2 border-b border-gray-50 flex-shrink-0">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search conversations..." 
                  className="w-full bg-gray-50 rounded-lg pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-100" 
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
              {loading ? (
                <div className="p-8 text-center text-gray-400 text-xs flex flex-col items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                  <span>Loading conversations...</span>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-xs">
                  No conversations found.
                </div>
              ) : (
                filteredConversations.map((c) => {
                  const isActive = activeConvId === c.conversation_id;
                  const initials = getInitials(c.recipient_name);
                  const colorClass = ROLE_COLORS[c.recipient_role] || 'bg-blue-100 text-blue-700';

                  return (
                    <button
                      key={c.conversation_id}
                      onClick={() => setActiveConvId(c.conversation_id)}
                      className={`w-full flex items-start gap-3 p-3 hover:bg-gray-50 text-left transition-all cursor-pointer ${
                        isActive ? 'bg-blue-50/70' : ''
                      }`}
                    >
                      <div className={`w-9 h-9 ${colorClass} rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-sm`}>
                        {initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-semibold truncate ${isActive ? 'text-blue-700' : 'text-gray-900'}`}>
                            {c.recipient_name}
                          </span>
                          <span className="text-[10px] text-gray-400 whitespace-nowrap ml-1">
                            {formatTime(c.last_message_time)}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                          {c.last_message || 'Start the conversation...'}
                        </p>
                      </div>
                      {Number(c.unread_count) > 0 && (
                        <span className="bg-blue-500 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 ml-1 flex-shrink-0 self-center">
                          {c.unread_count}
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Panel */}
          <div className="col-span-3 bg-white border border-gray-100 rounded-xl shadow-sm flex flex-col overflow-hidden">
            {activeConv ? (
              <>
                {/* Header */}
                <div className="p-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0 bg-white">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{activeConv.recipient_name}</p>
                    <p className="text-xs text-gray-400 capitalize">
                      {activeConv.recipient_role === 'provider' ? 'Verified Service Provider' : 'Municipal City Team'} • Online
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-50" title="Call">
                      <Phone size={15} />
                    </button>
                    <button className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-50" title="Options">
                      <MoreHorizontal size={15} />
                    </button>
                  </div>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
                  <div className="flex items-center justify-center">
                    <span className="text-[10px] text-gray-400 bg-white shadow-xs border border-gray-200/60 rounded-full px-3 py-1 font-medium">
                      CONVERSATION HISTORY
                    </span>
                  </div>

                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-gray-400 text-xs">
                      No messages yet. Send a message to start chatting!
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isCitizen = msg.sender_role === 'citizen';
                      const initials = isCitizen ? 'ME' : getInitials(activeConv.recipient_name);
                      const timeStr = formatTime(msg.sent_at);

                      return (
                        <div key={msg.message_id} className={`flex gap-2.5 ${isCitizen ? 'flex-row-reverse' : ''}`}>
                          {!isCitizen && (
                            <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-bold text-[10px] flex-shrink-0 self-end shadow-xs">
                              {initials}
                            </div>
                          )}
                          <div className={`max-w-sm ${isCitizen ? 'items-end' : 'items-start'} flex flex-col`}>
                            <div className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-xs ${
                              isCitizen
                                ? 'bg-blue-600 text-white rounded-br-xs'
                                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-xs'
                            }`}>
                              {msg.message_text}
                            </div>
                            <div className={`flex items-center gap-1 mt-1 text-[10px] text-gray-400 ${isCitizen ? 'flex-row-reverse' : ''}`}>
                              <span>{timeStr}</span>
                              {isCitizen && <span className="text-blue-500 font-bold">✓✓</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input form */}
                <form onSubmit={handleSend} className="p-3 border-t border-gray-100 flex-shrink-0 bg-white">
                  <div className="flex items-center gap-2 bg-gray-50 border border-gray-200/70 rounded-xl px-3 py-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                    <button type="button" className="text-gray-400 hover:text-gray-600 cursor-pointer">
                      <Paperclip size={15} />
                    </button>
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Write a message... (Press Enter to send)"
                      className="flex-1 bg-transparent text-xs text-gray-800 placeholder-gray-400 focus:outline-none"
                    />
                    <button type="button" className="text-gray-400 hover:text-gray-600 cursor-pointer">
                      <Smile size={15} />
                    </button>
                    <button 
                      type="submit"
                      disabled={!input.trim() || sending}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
                    >
                      {sending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                      <span>Send</span>
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1.5 text-center">
                    All communications are secured and recorded in the municipal registry.
                  </p>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400 text-xs">
                Select a conversation from the left to start chatting.
              </div>
            )}
          </div>
        </div>
      </div>
    </CitizenLayout>
  );
}
