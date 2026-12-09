import { useCallback, useEffect, useRef, useState } from 'react'
import { Search, Download, Send, CheckCircle2, Loader2, Mail, Home, RotateCcw, MessageSquare } from 'lucide-react'
import { getCitizenComplaints, getCitizenComplaint, replyToCitizen, setCitizenComplaintStatus } from '../api/citizenComplaintsApi'
import { employeeInitials } from '../utils/employeeFormat'
import ChatMessages, { MessageTicks } from './ChatMessages'
import { downloadCsv, formatDue } from '../utils/taskFormat'

const STATUS = {
  open: { label: 'Open', className: 'bg-blue-50 text-blue-700 border-blue-200' },
  in_review: { label: 'In review', className: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  resolved: { label: 'Resolved', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
}
const TABS = [
  ['all', 'All'],
  ['open', 'Open'],
  ['in_review', 'In review'],
  ['resolved', 'Resolved'],
]
const code = (c) => `CMP-${String(c.complaint_id).padStart(4, '0')}`

function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.open
  return <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border whitespace-nowrap ${s.className}`}>{s.label}</span>
}

function Thread({ complaintId, onChanged }) {
  const [thread, setThread] = useState(null)
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const data = await getCitizenComplaint(complaintId)
        if (alive) { setThread(data); onChanged(data.complaint) }
      } catch (err) { if (alive) setError(err.message) }
    }
    load()
    const timer = setInterval(load, 5000)
    return () => { alive = false; clearInterval(timer) }
  }, [complaintId, onChanged])

  const count = thread?.messages.length || 0
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }) }, [count])

  async function send(status, kind) {
    const text = reply.trim()
    if (!text || busy) return
    setBusy(kind); setError('')
    try {
      const { message, complaint } = await replyToCitizen(complaintId, text, status)
      setReply('')
      setThread((t) => ({ complaint, messages: [...t.messages, message] }))
      onChanged(complaint)
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  async function changeStatus(status) {
    if (busy) return
    setBusy('status'); setError('')
    try {
      const complaint = await setCitizenComplaintStatus(complaintId, status)
      setThread((t) => ({ ...t, complaint }))
      onChanged(complaint)
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  if (!thread) {
    return (
      <div className="flex-1 flex items-center justify-center gap-2 text-xs text-slate-400 p-8">
        {error || <><Loader2 size={16} className="animate-spin" /> Loading conversation...</>}
      </div>
    )
  }

  const c = thread.complaint
  const firstName = (c.citizen_name || '').split(' ')[0]

  return (
    <>
      {/* Chat header */}
      <div className="px-5 py-3.5 border-b border-slate-100 bg-white flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
            {employeeInitials(c.citizen_name)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 truncate">{c.subject}</h2>
              <StatusBadge status={c.status} />
            </div>
            <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5">
              <span className="font-medium text-slate-700">{c.citizen_name}</span>
              <span className="flex items-center gap-1"><Mail size={11} /> {c.citizen_email}</span>
              {c.citizen_unit && <span className="flex items-center gap-1"><Home size={11} /> Unit {c.citizen_unit}</span>}
              <span className="text-slate-400">{code(c)} · {c.category}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {c.status === 'resolved' ? (
            <button disabled={!!busy} onClick={() => changeStatus('in_review')} className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-50">
              {busy === 'status' ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />} Reopen
            </button>
          ) : (
            <button disabled={!!busy} onClick={() => changeStatus('resolved')} className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-50">
              {busy === 'status' ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />} Mark resolved
            </button>
          )}
        </div>
      </div>

      {/* Messages feed */}
      <div className="flex-1 overflow-y-auto px-4 py-5 bg-slate-50/70">
        <ChatMessages messages={thread.messages} myRole="provider" endRef={endRef} />
      </div>

      {/* Compose bar */}
      <div className="p-4 border-t border-slate-100 bg-white flex-shrink-0 space-y-2">
        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-2.5 text-xs">{error}</p>}
        <div className="flex gap-2.5 items-end">
          <textarea
            rows={2}
            maxLength={4000}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                send(null, 'reply')
              }
            }}
            aria-label={`Reply to ${firstName || 'the citizen'}`}
            placeholder={`Reply to ${firstName || 'the citizen'}... (Enter to send, Shift+Enter for new line)`}
            className="flex-1 min-w-0 resize-none px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          {c.status !== 'resolved' && (
            <button
              type="button"
              disabled={!!busy || !reply.trim()}
              onClick={() => send('resolved', 'resolve')}
              title="Send reply and mark complaint resolved"
              className="hidden sm:flex items-center gap-1.5 px-3 py-3 border border-emerald-200 hover:bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold disabled:opacity-40 whitespace-nowrap"
            >
              {busy === 'resolve' ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />} Reply & resolve
            </button>
          )}
          <button
            type="button"
            disabled={!!busy || !reply.trim()}
            onClick={() => send(null, 'reply')}
            aria-label="Send reply"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-xl disabled:opacity-40 flex items-center justify-center"
          >
            {busy === 'reply' ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
          </button>
        </div>
      </div>
    </>
  )
}

export default function CitizenComplaints() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [order, setOrder] = useState('newest')
  const [selectedId, setSelectedId] = useState(null)

  const load = useCallback(async () => {
    try { setData(await getCitizenComplaints()); setError('') } catch (err) { setError(err.message) }
  }, [])
  useEffect(() => {
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [load])

  const upsert = useCallback((saved) => {
    setData((d) => {
      if (!d) return d
      const complaints = d.complaints.map((c) => (c.complaint_id === saved.complaint_id ? { ...c, ...saved } : c))
      const count = (s) => complaints.filter((c) => c.status === s).length
      return { ...d, complaints, counts: { all: complaints.length, open: count('open'), in_review: count('in_review'), resolved: count('resolved') } }
    })
  }, [])

  const complaints = data?.complaints || []
  const q = search.trim().toLowerCase()
  const visible = complaints
    .filter((c) => (tab === 'all' || c.status === tab)
      && (!q || [c.subject, c.citizen_name, c.citizen_email, c.category, c.last_message, code(c)].some((v) => v?.toLowerCase().includes(q))))
    .sort((a, b) => (order === 'newest' ? -1 : 1) * (new Date(a.last_activity) - new Date(b.last_activity)))
  const selected = complaints.find((c) => c.complaint_id === selectedId) || visible[0] || null

  function exportCsv() {
    downloadCsv('citizen-complaints.csv', [
      ['ID', 'Submitted', 'Citizen', 'Email', 'Subject', 'Category', 'Status', 'Last activity', 'Resolved'],
      ...complaints.map((c) => [code(c), c.created_at, c.citizen_name, c.citizen_email, c.subject, c.category, (STATUS[c.status] || STATUS.open).label, c.last_activity, c.resolved_at]),
    ])
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Citizen complaints & messages</h1>
          <p className="text-xs text-slate-500 mt-1">Complaints and messages citizens sent to you. Reply and resolve them here.</p>
        </div>
        <button disabled={!complaints.length} onClick={exportCsv} className="self-start flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-50">
          <Download size={14} /> Export records
        </button>
      </div>

      {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
      {!data && !error && <p className="flex items-center gap-2 text-sm text-slate-500 py-8"><Loader2 size={16} className="animate-spin" /> Loading conversations...</p>}

      {data && (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden grid grid-cols-1 lg:grid-cols-5 lg:h-[calc(100vh-190px)] min-h-[540px]">
          {/* Left Inbox Sidebar */}
          <div className="lg:col-span-2 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col overflow-hidden">
            <div className="p-3.5 border-b border-slate-100 space-y-2.5 flex-shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900">Inbox</h2>
                  {data.unread > 0 && <span className="text-[10px] font-bold bg-blue-600 text-white rounded-full px-2 py-0.5">{data.unread} new</span>}
                </div>
                <select aria-label="Order" value={order} onChange={(e) => setOrder(e.target.value)} className="text-[11px] font-medium text-slate-500 bg-transparent border-0 p-0 focus:outline-none">
                  <option value="newest">Latest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search citizen, subject, or ID..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
                {TABS.map(([v, label]) => (
                  <button
                    key={v}
                    role="tab"
                    aria-selected={tab === v}
                    onClick={() => setTab(v)}
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors ${tab === v ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    {label} {data.counts[v] ?? 0}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {visible.map((c) => {
                const isSelected = selected?.complaint_id === c.complaint_id
                return (
                  <button
                    key={c.complaint_id}
                    onClick={() => setSelectedId(c.complaint_id)}
                    className={`w-full flex items-start gap-3 p-3.5 text-left transition-colors ${isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50/80'}`}
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs flex-shrink-0">
                      {employeeInitials(c.citizen_name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-bold truncate ${isSelected ? 'text-blue-700' : 'text-slate-900'}`}>{c.subject}</span>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap">{formatDue(c.last_activity)}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{c.citizen_name} · {c.category}</p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <p className="text-[11px] text-slate-400 truncate flex items-center gap-1 min-w-0">
                          {c.last_sender === 'provider' && <MessageTicks message={{ delivered_at: c.last_delivered_at, read_at: c.last_read_at }} className="flex-shrink-0" />}
                          <span className="truncate">{c.last_message}</span>
                        </p>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          {c.unread_count > 0 && <span className="text-[10px] font-bold bg-blue-600 text-white rounded-full px-1.5">{c.unread_count}</span>}
                          <StatusBadge status={c.status} />
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
              {visible.length === 0 && (
                <p className="text-xs text-slate-400 py-10 px-4 text-center">
                  {complaints.length ? 'No conversations match.' : 'No citizen complaints yet. They appear here when a citizen sends one to you.'}
                </p>
              )}
            </div>
          </div>

          {/* Right Chat Panel */}
          <div className="lg:col-span-3 flex flex-col overflow-hidden bg-white">
            {selected ? (
              <Thread key={selected.complaint_id} complaintId={selected.complaint_id} onChanged={upsert} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-8 text-xs text-slate-400">
                <MessageSquare className="w-7 h-7 text-slate-300" />
                <p>Select a conversation on the left to read and reply.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
