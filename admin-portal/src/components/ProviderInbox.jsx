import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Search, Send, Loader2, Mail, Briefcase, MessageSquarePlus } from 'lucide-react'
import ChatMessages, { MessageTicks } from './ChatMessages'
import { getProviderThreads, getProviderThread, sendProviderMessage } from '../api/adminApi'

const TZ = 'Africa/Cairo'
function when(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const key = (x) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(x)
  return key(d) === key(new Date())
    ? new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(d)
    : new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short' }).format(d)
}
const initials = (name) => (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

function Thread({ providerId, onSent }) {
  const [thread, setThread] = useState(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const data = await getProviderThread(providerId)
        if (alive) { setThread(data); setError('') }
      } catch (err) { if (alive) setError(err.message) }
    }
    load()
    const timer = setInterval(load, 5000)
    return () => { alive = false; clearInterval(timer) }
  }, [providerId])

  const count = thread?.messages.length || 0
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }) }, [count])

  async function send() {
    const body = text.trim()
    if (!body || busy) return
    setBusy(true); setError('')
    try {
      const message = await sendProviderMessage(providerId, body)
      setText('')
      setThread((t) => ({ ...t, messages: [...t.messages, message] }))
      onSent(providerId, message)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  if (!thread) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 flex items-center justify-center gap-2 text-xs text-slate-400">
        {error || <><Loader2 className="w-4 h-4 animate-spin" /> Loading conversation...</>}
      </div>
    )
  }
  const p = thread.provider

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className="p-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">{initials(p.organization_name)}</div>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900 truncate">{p.organization_name}</h2>
          <p className="text-[11px] text-slate-500 flex items-center gap-1"><Mail className="w-3 h-3" /> {p.email}</p>
        </div>
      </div>

      <div className="px-4 py-5 h-[380px] overflow-y-auto bg-slate-50/70">
        {thread.messages.length === 0
          ? <p className="text-center text-xs text-slate-400 mt-24">No messages yet. Write the first message to {p.organization_name}.</p>
          : <ChatMessages messages={thread.messages} myRole="admin" otherName={p.organization_name} endRef={endRef} />}
      </div>

      <div className="p-4 border-t border-slate-100 space-y-3">
        <textarea rows={2} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          aria-label={`Message ${p.organization_name}`}
          placeholder={`Message ${p.organization_name}... (Enter to send, Shift+Enter for a new line)`}
          className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        <div className="flex justify-end">
          <button disabled={busy || !text.trim()} onClick={send} className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold disabled:opacity-60">
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} Send
          </button>
        </div>
      </div>
    </div>
  )
}

// Direct conversations between the city administration and each service provider
export default function ProviderInbox() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    try { setData(await getProviderThreads()); setError('') } catch (err) { setError(err.message) }
  }, [])
  useEffect(() => {
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [load])

  // Opening a thread marks it read on the server; mirror that locally
  useEffect(() => {
    if (!id) return
    setData((d) => d && ({
      ...d,
      providers: d.providers.map((p) => (String(p.provider_id) === id ? { ...p, unread_count: 0 } : p)),
    }))
  }, [id])

  const onSent = useCallback((providerId, m) => {
    setData((d) => d && ({
      ...d,
      providers: d.providers
        .map((p) => (p.provider_id === providerId ? { ...p, last_message: m.message_text, last_sender: 'admin', last_activity: m.sent_at, last_delivered_at: null, last_read_at: null } : p))
        .sort((a, b) => new Date(b.last_activity || 0) - new Date(a.last_activity || 0)),
    }))
  }, [])

  const providers = data?.providers || []
  const q = search.trim().toLowerCase()
  const visible = providers.filter((p) => !q || [p.organization_name, p.email, p.last_message].some((v) => v?.toLowerCase().includes(q)))
  const selected = providers.find((p) => String(p.provider_id) === id) || null

  if (error && !data) return <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>
  if (!data) return <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading providers...</p>

  return (
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 items-start">
      <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800">Service providers</h2>
            {data.unread > 0 && <span className="text-[10px] font-bold bg-blue-600 text-white rounded-full px-2 py-0.5">{data.unread} unread</span>}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search provider..." className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          </div>
        </div>
        <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
          {visible.map((p) => {
            const active = selected?.provider_id === p.provider_id
            return (
              <button key={p.provider_id} onClick={() => navigate(`/messages/providers/${p.provider_id}`)}
                className={`w-full text-left p-4 flex gap-3 ${active ? 'bg-blue-50/60' : 'hover:bg-slate-50'}`}>
                <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold flex-shrink-0">{initials(p.organization_name)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold truncate ${active ? 'text-blue-700' : 'text-slate-900'}`}>{p.organization_name}</span>
                    <span className={`text-[10px] whitespace-nowrap ${p.unread_count ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>{when(p.last_activity)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-[11px] text-slate-400 flex items-center gap-1 min-w-0">
                      {p.last_sender === 'admin' && <MessageTicks message={{ delivered_at: p.last_delivered_at, read_at: p.last_read_at }} className="flex-shrink-0" />}
                      {p.last_message
                        ? <span className="truncate">{p.last_message}</span>
                        : <span className="flex items-center gap-1 text-blue-600"><MessageSquarePlus className="w-3 h-3" /> Start a conversation</span>}
                    </p>
                    {p.unread_count > 0 && <span className="text-[10px] font-bold bg-blue-600 text-white rounded-full px-1.5 flex-shrink-0">{p.unread_count}</span>}
                  </div>
                </div>
              </button>
            )
          })}
          {visible.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
              <Briefcase className="w-6 h-6 text-slate-300" />
              {providers.length ? 'No providers match.' : 'No service providers are registered yet.'}
            </div>
          )}
        </div>
      </div>
      <div className="xl:col-span-3">
        {selected
          ? <Thread key={selected.provider_id} providerId={selected.provider_id} onSent={onSent} />
          : <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-xs text-slate-400">Choose a provider to read or start a conversation.</div>}
      </div>
    </div>
  )
}
