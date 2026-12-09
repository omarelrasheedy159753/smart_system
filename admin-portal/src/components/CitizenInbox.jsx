import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Search, Download, Send, CheckCircle2, Loader2, Mail, Home, RotateCcw, LifeBuoy, Users, MessageSquare } from 'lucide-react'
import ChatMessages, { MessageTicks } from './ChatMessages'
import CitizenContacts from './CitizenContacts'
import { getComplaints, getComplaint, replyToComplaint, setComplaintStatus } from '../api/adminApi'

const STATUS = {
  open: { label: 'Open', className: 'bg-blue-50 text-blue-700' },
  in_review: { label: 'In review', className: 'bg-amber-50 text-amber-700' },
  resolved: { label: 'Resolved', className: 'bg-emerald-50 text-emerald-700' },
}
const code = (c) => `CMP-${String(c.complaint_id).padStart(4, '0')}`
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

function csvCell(value) {
  let cell = String(value ?? '')
  if (/^[\s]*[=+@-]|^[\t\r\n]/.test(cell)) cell = `'${cell}`
  return `"${cell.replaceAll('"', '""')}"`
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
        const data = await getComplaint(complaintId)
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
      const { message, complaint } = await replyToComplaint(complaintId, text, status)
      setReply('')
      setThread((t) => ({ complaint, messages: [...t.messages, message] }))
      onChanged(complaint)
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  async function changeStatus(status) {
    if (busy) return
    setBusy('status'); setError('')
    try {
      const complaint = await setComplaintStatus(complaintId, status)
      setThread((t) => ({ ...t, complaint }))
      onChanged(complaint)
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  if (!thread) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 flex items-center justify-center gap-2 text-xs text-slate-400">
        {error || <><Loader2 className="w-4 h-4 animate-spin" /> Loading conversation...</>}
      </div>
    )
  }
  const c = thread.complaint
  const firstName = (c.citizen_name || '').split(' ')[0]

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
      <div className="p-5 border-b border-slate-100 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 break-words">{c.subject}</h2>
            <p className="text-[11px] text-slate-400 mt-0.5 font-mono">{code(c)} · {c.category} · Submitted {when(c.created_at)}</p>
          </div>
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS[c.status].className}`}>{STATUS[c.status].label}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">{initials(c.citizen_name)}</div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{c.citizen_name}</p>
            <p className="text-[11px] text-slate-500 flex flex-wrap gap-x-3">
              <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {c.citizen_email}</span>
              {c.citizen_unit && <span className="flex items-center gap-1"><Home className="w-3 h-3" /> Unit {c.citizen_unit}</span>}
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 py-5 h-[380px] overflow-y-auto bg-slate-50/70">
        <ChatMessages messages={thread.messages} myRole="admin" endRef={endRef} />
      </div>

      <div className="p-4 border-t border-slate-100 space-y-3">
        <textarea rows={2} maxLength={4000} value={reply} onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(null, 'reply') } }}
          aria-label={`Reply to ${firstName || 'the citizen'}`}
          placeholder={`Reply to ${firstName || 'the citizen'}... (Enter to send, Shift+Enter for a new line)`}
          className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {c.status === 'resolved' ? (
            <button disabled={!!busy} onClick={() => changeStatus('in_review')} className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-50">
              {busy === 'status' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />} Reopen
            </button>
          ) : (
            <button disabled={!!busy} onClick={() => changeStatus('resolved')} className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-50">
              {busy === 'status' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />} Mark resolved
            </button>
          )}
          <div className="flex gap-2">
            {c.status !== 'resolved' && (
              <button disabled={!!busy || !reply.trim()} onClick={() => send('resolved', 'resolve')} className="flex items-center gap-1.5 px-3.5 py-2 border border-emerald-200 text-emerald-700 rounded-lg text-xs font-semibold disabled:opacity-50">
                {busy === 'resolve' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />} Reply & resolve
              </button>
            )}
            <button disabled={!!busy || !reply.trim()} onClick={() => send(null, 'reply')} className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold disabled:opacity-60">
              {busy === 'reply' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// All registered citizens, plus existing conversations with the administration.
export default function CitizenInbox() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [view, setView] = useState('citizens')
  const showContacts = view === 'citizens' && !id

  const load = useCallback(async () => {
    try { setData(await getComplaints()); setError('') } catch (err) { setError(err.message) }
  }, [])
  useEffect(() => {
    load()
    const timer = setInterval(load, 10000)
    return () => clearInterval(timer)
  }, [load])

  const upsert = useCallback((saved) => {
    setData((d) => {
      const existing = d?.complaints || []
      const complaints = existing.some((c) => c.complaint_id === saved.complaint_id)
        ? existing.map((c) => (c.complaint_id === saved.complaint_id ? { ...c, ...saved } : c))
        : [saved, ...existing]
      const count = (s) => complaints.filter((c) => c.status === s).length
      return {
        ...d,
        complaints,
        counts: { all: complaints.length, open: count('open'), in_review: count('in_review'), resolved: count('resolved') },
        unread: complaints.reduce((sum, c) => sum + c.unread_count, 0),
      }
    })
  }, [])

  const complaints = data?.complaints || []
  const q = search.trim().toLowerCase()
  const visible = complaints.filter((c) => (tab === 'all' || c.status === tab)
    && (!q || [c.subject, c.citizen_name, c.citizen_email, c.category, c.last_message, code(c)].some((v) => v?.toLowerCase().includes(q))))
  const selected = complaints.find((c) => String(c.complaint_id) === id) || visible[0] || null

  function conversationStarted(complaint) {
    upsert(complaint)
    setView('conversations')
    setTab('all')
    setSearch('')
    navigate(`/messages/citizens/${complaint.complaint_id}`)
  }

  function exportCsv() {
    const rows = [
      ['ID', 'Submitted', 'Citizen', 'Email', 'Subject', 'Category', 'Status', 'Last activity', 'Resolved'],
      ...complaints.map((c) => [code(c), c.created_at, c.citizen_name, c.citizen_email, c.subject, c.category, STATUS[c.status].label, c.last_activity, c.resolved_at]),
    ]
    const url = URL.createObjectURL(new Blob(['﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'city-complaints.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2" aria-label="Citizen message views">
          <button type="button" onClick={() => { setView('citizens'); navigate('/messages/citizens') }} aria-pressed={showContacts}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold ${showContacts ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            <Users className="w-4 h-4" /> All citizens
          </button>
          <button type="button" onClick={() => { setView('conversations'); navigate('/messages/citizens') }} aria-pressed={!showContacts}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold ${!showContacts ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            <MessageSquare className="w-4 h-4" /> Conversations{data ? ` (${data.counts.all})` : ''}
            {data?.unread > 0 && <span className="rounded-full bg-blue-600 text-white px-1.5 text-[10px]">{data.unread} unread</span>}
          </button>
        </div>
        {showContacts ? <CitizenContacts onStarted={conversationStarted} /> : <>
        <div className="flex items-end justify-between gap-4 border-b border-slate-200">
          <div className="flex gap-6 text-xs font-medium overflow-x-auto">
            {[['all', 'All'], ['open', 'Open'], ['in_review', 'In review'], ['resolved', 'Resolved']].map(([v, label]) => (
              <button key={v} onClick={() => setTab(v)} className={`py-3 -mb-px border-b-2 whitespace-nowrap ${tab === v ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                {label} · {data ? data.counts[v] : '–'}
              </button>
            ))}
          </div>
          <button disabled={!complaints.length} onClick={exportCsv} className="mb-2 px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm disabled:opacity-50">
            <Download className="w-3.5 h-3.5 text-slate-500" /> Export
          </button>
        </div>

        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        {!data && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading conversations...</p>}

        {data && (
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 items-start">
            <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-800">Inbox</h2>
                  {data.unread > 0 && <span className="text-[10px] font-bold bg-blue-600 text-white rounded-full px-2 py-0.5">{data.unread} unread</span>}
                </div>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by citizen, subject or ID..." className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
              </div>
              <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                {visible.map((c) => {
                  const active = selected?.complaint_id === c.complaint_id
                  return (
                    <button key={c.complaint_id} onClick={() => navigate(`/messages/citizens/${c.complaint_id}`)}
                      className={`w-full text-left p-4 flex gap-3 ${active ? 'bg-blue-50/60' : 'hover:bg-slate-50'}`}>
                      <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold flex-shrink-0">{initials(c.citizen_name)}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-xs font-semibold truncate ${active ? 'text-blue-700' : 'text-slate-900'}`}>{c.citizen_name}</span>
                          <span className={`text-[10px] whitespace-nowrap ${c.unread_count ? 'text-blue-600 font-semibold' : 'text-slate-400'}`}>{when(c.last_activity)}</span>
                        </div>
                        <p className="text-xs text-slate-700 truncate mt-0.5">{c.subject}</p>
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <p className="text-[11px] text-slate-400 flex items-center gap-1 min-w-0">
                            {c.last_sender === 'admin' && <MessageTicks message={{ delivered_at: c.last_delivered_at, read_at: c.last_read_at }} className="flex-shrink-0" />}
                            <span className="truncate">{c.last_message}</span>
                          </p>
                          <span className="flex items-center gap-1.5 flex-shrink-0">
                            {c.unread_count > 0 && <span className="text-[10px] font-bold bg-blue-600 text-white rounded-full px-1.5">{c.unread_count}</span>}
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS[c.status].className}`}>{STATUS[c.status].label}</span>
                          </span>
                        </div>
                      </div>
                    </button>
                  )
                })}
                {visible.length === 0 && (
                  <div className="p-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                    <LifeBuoy className="w-6 h-6 text-slate-300" />
                    {complaints.length ? 'No messages match.' : 'No conversations yet. Open All citizens to contact someone.'}
                  </div>
                )}
              </div>
            </div>
            <div className="xl:col-span-3">
              {selected
                ? <Thread key={selected.complaint_id} complaintId={selected.complaint_id} onChanged={upsert} />
                : <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-xs text-slate-400">Select a conversation to read and reply.</div>}
            </div>
          </div>
        )}
        </>}
      </div>
  )
}
