import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Send, Plus, Loader2, X, Building2, Landmark, Info } from 'lucide-react';
import { getRecipients, getComplaints, createComplaint, getComplaintThread, replyToComplaint } from '../api/complaintsApi';
import ChatMessages, { MessageTicks } from '../components/ChatMessages';

const STATUS = {
  open: { label: 'Open', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  in_review: { label: 'In review', className: 'bg-amber-50 text-amber-700 border-amber-200' },
  resolved: { label: 'Resolved', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
};
const FILTERS = [['all', 'All'], ['open', 'Open'], ['in_review', 'In review'], ['resolved', 'Resolved']];
const code = (c) => `CMP-${String(c.complaint_id).padStart(4, '0')}`;

function formatWhen(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay
    ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

function initials(name) {
  return (name || 'CA').split(' ').filter(Boolean).map((n) => n[0]).slice(0, 2).join('').toUpperCase();
}

function RecipientAvatar({ complaint, size = 'w-9 h-9 text-xs' }) {
  const admin = complaint.recipient_role === 'admin';
  return (
    <div className={`${size} ${admin ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'} rounded-full flex items-center justify-center font-bold flex-shrink-0`}>
      {admin ? <Landmark size={15} /> : initials(complaint.recipient_name)}
    </div>
  );
}

function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.open;
  return <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${s.className}`}>{s.label}</span>;
}

function NewComplaintModal({ recipients, categories, initialTo, initialSubject, onClose, onCreated }) {
  const id = useId();
  const dialog = useRef(null);
  const providers = recipients.filter((r) => r.recipient_role === 'provider');
  const hasAdmin = recipients.some((r) => r.recipient_role === 'admin');
  const initial = initialTo === 'admin' && hasAdmin
    ? 'admin:'
    : initialTo && providers.some((p) => String(p.recipient_id) === String(initialTo))
      ? `provider:${initialTo}`
      : '';
  const [form, setForm] = useState({
    to: initial,
    category: categories[0] || 'Other',
    subject: initialSubject || '',
    description: '',
  });
  const [recipientSearch, setRecipientSearch] = useState('');
  const query = recipientSearch.trim().toLowerCase();
  const visibleRecipients = recipients.filter((r) => !query || [
    r.name,
    r.email,
    r.recipient_role === 'admin' ? 'city administration admin support' : 'provider service',
  ].some((v) => v?.toLowerCase().includes(query)));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const input = 'w-full mt-1 px-3 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400';

  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setError(''); };

  async function submit(e) {
    e.preventDefault();
    if (saving) return;
    if (!form.to) {
      setError('Choose someone to message (a service provider or the city administration).');
      return;
    }
    const [role, recipientId] = form.to.split(':');
    setSaving(true);
    try {
      onCreated(await createComplaint({
        recipient_role: role,
        recipient_id: role === 'provider' ? Number(recipientId) : null,
        category: form.category,
        subject: form.subject,
        description: form.description,
      }));
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby={`${id}-t`} onCancel={(e) => { e.preventDefault(); if (!saving) onClose(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-0 border border-gray-200 shadow-2xl backdrop:bg-gray-900/50">
      <form onSubmit={submit} className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={`${id}-t`} className="text-lg font-bold text-gray-900">Message someone / New complaint</h2>
            <p className="text-xs text-gray-500 mt-1">Select a service provider or the city administration to send your message or complaint.</p>
          </div>
          <button type="button" disabled={saving} onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-gray-700">Send to *
            <input
              type="search"
              value={recipientSearch}
              onChange={(event) => setRecipientSearch(event.target.value)}
              placeholder="Search by provider name, email, or City administration..."
              className={input}
            />
          </label>
          <div className="max-h-44 overflow-y-auto border border-gray-200 rounded-lg divide-y divide-gray-100 bg-gray-50/40" role="radiogroup" aria-label="Recipient">
            {visibleRecipients.length === 0 ? (
              <p className="p-3 text-xs text-gray-500 text-center" role="status">No matching recipients found.</p>
            ) : visibleRecipients.map((r) => {
              const key = r.recipient_role === 'admin' ? 'admin:' : `provider:${r.recipient_id}`;
              const selected = form.to === key;
              const isAdmin = r.recipient_role === 'admin';
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => set('to', key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${selected ? 'bg-blue-50 text-blue-900' : 'hover:bg-white text-gray-800'}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${isAdmin ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                    {isAdmin ? <Landmark size={14} /> : initials(r.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{r.name}</p>
                    <p className="text-[11px] text-gray-500 truncate">{isAdmin ? 'City administration' : (r.email || 'Service provider')}</p>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${selected ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-500 border-gray-200'}`}>
                    {selected ? 'Selected' : 'Select'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="block text-xs font-semibold text-gray-700">Category *
          <select required value={form.category} onChange={(e) => set('category', e.target.value)} className={input}>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="block text-xs font-semibold text-gray-700">Subject *
          <input required minLength={3} maxLength={200} value={form.subject} onChange={(e) => set('subject', e.target.value)} className={input} placeholder="Short summary of your complaint or message" />
        </label>
        <label className="block text-xs font-semibold text-gray-700">Message *
          <textarea required minLength={5} maxLength={4000} rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} className={input} placeholder="Write your message or describe what happened..." />
        </label>

        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" disabled={saving} onClick={onClose} className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600">Cancel</button>
          <button disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold">
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Send message
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default function Complaints() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState([]);
  const [recipients, setRecipients] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [thread, setThread] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [creating, setCreating] = useState(() => searchParams.has('to'));
  const endRef = useRef(null);

  const loadList = useCallback(async () => {
    try {
      setComplaints(await getComplaints());
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadList();
    getRecipients().then(setRecipients).catch((err) => setError(err.message));
    const timer = setInterval(loadList, 10000);
    return () => clearInterval(timer);
  }, [loadList]);

  // Open the newest complaint when nothing is selected yet
  useEffect(() => {
    if (!activeId && complaints.length) setActiveId(complaints[0].complaint_id);
  }, [complaints, activeId]);

  // Thread of the selected complaint, refreshed every 5 seconds
  useEffect(() => {
    if (!activeId) return undefined;
    let alive = true;
    async function load() {
      try {
        const data = await getComplaintThread(activeId);
        if (!alive) return;
        setThread(data);
        setComplaints((list) => list.map((c) => (c.complaint_id === activeId ? { ...c, ...data.complaint } : c)));
      } catch (err) {
        if (alive) setSendError(err.message);
      }
    }
    setThread(null);
    load();
    const timer = setInterval(load, 5000);
    return () => { alive = false; clearInterval(timer); };
  }, [activeId]);

  const messageCount = thread?.messages.length || 0;
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messageCount]);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || !activeId || sending) return;
    setSending(true);
    setSendError('');
    try {
      const { message, complaint } = await replyToComplaint(activeId, text);
      setInput('');
      setThread((t) => ({ complaint, messages: [...(t?.messages || []), message] }));
      setComplaints((list) => [{ ...complaint }, ...list.filter((c) => c.complaint_id !== complaint.complaint_id)]);
    } catch (err) {
      setSendError(err.message);
    } finally {
      setSending(false);
    }
  }

  function closeModal() {
    setCreating(false);
    if (searchParams.has('to') || searchParams.has('subject')) setSearchParams({}, { replace: true });
  }

  function created(complaint) {
    setComplaints((list) => [complaint, ...list]);
    setFilter('all');
    setSearch('');
    setActiveId(complaint.complaint_id);
    closeModal();
  }

  const q = search.trim().toLowerCase();
  const visible = complaints.filter((c) => (filter === 'all' || c.status === filter)
    && (!q || [c.subject, c.recipient_name, c.recipient_email, c.category, c.last_message, code(c)].some((v) => v?.toLowerCase().includes(q))));
  const count = (s) => (s === 'all' ? complaints.length : complaints.filter((c) => c.status === s).length);
  const active = thread?.complaint;

  return (
    <main className="min-h-screen bg-gray-50" aria-label="Complaints & Messages">
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Complaints & Messages</h1>
            <p className="text-gray-500 text-sm mt-1">Message a service provider or the city administration to submit a complaint and follow their replies.</p>
          </div>
          <button onClick={() => setCreating(true)} disabled={!recipients}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-sm">
            <Plus size={14} /> Message someone / New complaint
          </button>
        </div>

        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:h-[calc(100vh-220px)]">
          {/* Inbox */}
          <div className="lg:col-span-2 bg-white border border-gray-100 rounded-xl shadow-sm flex flex-col overflow-hidden min-h-[300px]">
            <div className="p-3 border-b border-gray-100 space-y-2.5 flex-shrink-0">
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="search" aria-label="Search complaints" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search complaints, provider name or email..."
                  className="w-full bg-gray-50 rounded-lg pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-100" />
              </div>
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
                {FILTERS.map(([value, label]) => (
                  <button key={value} role="tab" aria-selected={filter === value} onClick={() => setFilter(value)}
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${filter === value ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    {label} {count(value)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
              {loading ? (
                <div className="p-8 flex flex-col items-center gap-2 text-gray-400 text-xs"><Loader2 className="w-5 h-5 animate-spin text-blue-500" /> Loading complaints...</div>
              ) : visible.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-xs">
                  {complaints.length ? 'No complaints match.' : 'You have not sent any complaints yet. Use “New complaint” to send one.'}
                </div>
              ) : visible.map((c) => {
                const isActive = c.complaint_id === activeId;
                return (
                  <button key={c.complaint_id} onClick={() => { setActiveId(c.complaint_id); setSendError(''); }}
                    className={`w-full flex items-start gap-3 p-3 text-left hover:bg-gray-50 ${isActive ? 'bg-blue-50/70' : ''}`}>
                    <RecipientAvatar complaint={c} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold truncate ${isActive ? 'text-blue-700' : 'text-gray-900'}`}>{c.subject}</span>
                        <span className="text-[10px] text-gray-400 whitespace-nowrap">{formatWhen(c.last_activity)}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 truncate mt-0.5" title={c.recipient_email || undefined}>To {c.recipient_name}{c.recipient_email ? ` · ${c.recipient_email}` : ''}</p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <p className="text-[11px] text-gray-400 truncate flex items-center gap-1 min-w-0">
                          {c.last_sender === 'citizen' && <MessageTicks message={{ delivered_at: c.last_delivered_at, read_at: c.last_read_at }} className="flex-shrink-0" />}
                          <span className="truncate">{c.last_message}</span>
                        </p>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {c.unread_count > 0 && <span className="bg-blue-500 text-white text-[10px] font-bold rounded-full px-1.5">{c.unread_count}</span>}
                          <StatusBadge status={c.status} />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Thread */}
          <div className="lg:col-span-3 bg-white border border-gray-100 rounded-xl shadow-sm flex flex-col overflow-hidden min-h-[400px]">
            {!activeId ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-400 text-xs p-8 text-center">
                <p>Select a conversation on the left, or message a provider or city administration.</p>
                {recipients && (
                  <button type="button" onClick={() => setCreating(true)}
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg">
                    <Plus size={14} /> Message someone / New complaint
                  </button>
                )}
              </div>
            ) : !active ? (
              <div className="flex-1 flex items-center justify-center text-gray-400 text-xs gap-2"><Loader2 size={16} className="animate-spin" /> Loading...</div>
            ) : (
              <>
                <div className="p-4 border-b border-gray-100 flex items-start justify-between gap-3 flex-shrink-0">
                  <div className="flex items-start gap-3 min-w-0">
                    <RecipientAvatar complaint={active} />
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate">{active.subject}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        {active.recipient_role === 'admin' ? <Landmark size={12} /> : <Building2 size={12} />}
                        To {active.recipient_name} · {active.recipient_role === 'admin' ? 'City administration' : 'Service provider'}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">{code(active)} · {active.category} · Sent {new Date(active.created_at).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    </div>
                  </div>
                  <StatusBadge status={active.status} />
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-5 bg-slate-50/70">
                  <ChatMessages messages={thread.messages} myRole="citizen" endRef={endRef} />
                </div>

                <form onSubmit={send} className="p-4 border-t border-slate-100 flex-shrink-0 space-y-2 bg-white">
                  {active.status === 'resolved' && (
                    <p className="flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
                      <Info size={13} /> This complaint was marked resolved. Sending a new message opens it again.
                    </p>
                  )}
                  {sendError && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg px-3 py-2 text-xs">{sendError}</p>}
                  <div className="flex gap-3 items-end">
                    <textarea
                      rows={2}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                          e.preventDefault();
                          send(e);
                        }
                      }}
                      maxLength={4000}
                      aria-label="Message"
                      placeholder="Type a message..."
                      className="flex-1 min-w-0 resize-none px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || sending}
                      aria-label="Send message"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl disabled:opacity-40 flex items-center justify-center"
                    >
                      {sending ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      {creating && recipients && (
        <NewComplaintModal recipients={recipients.recipients} categories={recipients.categories}
          initialTo={searchParams.get('to')} initialSubject={searchParams.get('subject')} onClose={closeModal} onCreated={created} />
      )}
    </main>
  );
}
