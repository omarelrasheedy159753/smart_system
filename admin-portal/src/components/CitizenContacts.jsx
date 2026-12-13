import { useEffect, useState } from 'react'
import { Users, Search, Send, Loader2, Mail, Home, MessageSquarePlus } from 'lucide-react'
import { getCitizenContacts, startCitizenConversation } from '../api/adminApi'

const initials = (name) => (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

function Compose({ citizen, onStarted }) {
  const [subject, setSubject] = useState('Message from city administration')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function send(event) {
    event.preventDefault()
    if (busy || !text.trim() || subject.trim().length < 3) return
    setBusy(true)
    setError('')
    try {
      const complaint = await startCitizenConversation(citizen.citizen_id, subject.trim(), text.trim())
      onStarted(complaint)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden" aria-label="New citizen conversation">
      <div className="p-5 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-900">Contact {citizen.full_name}</h2>
        <p className="text-xs text-slate-500 mt-1 break-all">{citizen.email}</p>
        {citizen.unit_number && <p className="text-xs text-slate-500 mt-1">Unit {citizen.unit_number}</p>}
      </div>
      <form onSubmit={send} className="p-5 space-y-4">
        <p className="text-xs text-slate-500">Start a new conversation. The citizen can read and reply in their Complaints &amp; Messages inbox.</p>
        <div>
          <label htmlFor="citizen-message-subject" className="block text-xs font-semibold text-slate-700 mb-1.5">Subject</label>
          <input id="citizen-message-subject" required minLength={3} maxLength={200} value={subject} disabled={busy}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60" />
        </div>
        <div>
          <label htmlFor="citizen-message-text" className="block text-xs font-semibold text-slate-700 mb-1.5">Message</label>
          <textarea id="citizen-message-text" required rows={6} maxLength={4000} value={text} disabled={busy}
            onChange={(e) => setText(e.target.value)} placeholder={`Write a message to ${citizen.full_name}...`}
            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60" />
        </div>
        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        <div className="flex justify-end">
          <button type="submit" disabled={busy || !text.trim() || subject.trim().length < 3}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold disabled:opacity-50">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {busy ? 'Sending...' : 'Send message'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default function CitizenContacts({ onStarted }) {
  const [citizens, setCitizens] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    let inFlight = false
    async function load() {
      if (inFlight) return
      inFlight = true
      try {
        const data = await getCitizenContacts()
        if (alive) { setCitizens(data.citizens); setError('') }
      } catch (err) {
        if (alive) setError(err.message)
      } finally { inFlight = false }
    }
    load()
    const timer = setInterval(load, 10000)
    return () => { alive = false; clearInterval(timer) }
  }, [attempt])

  const q = search.trim().toLowerCase()
  const visible = (citizens || []).filter((c) => [c.full_name, c.email, c.unit_number, String(c.citizen_id)].some((v) => v?.toLowerCase().includes(q)))
  const selected = citizens?.find((c) => c.citizen_id === selectedId)

  return (
    <div className="space-y-4">
      {error && <div role="alert" className="flex items-center justify-between gap-3 bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">
        <p>{error}</p><button type="button" onClick={() => setAttempt((a) => a + 1)} className="font-semibold underline">Try again</button>
      </div>}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 items-start">
        <section className="min-w-0 xl:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden" aria-label="Citizen contacts">
          <div className="p-4 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-800">All citizens</h2>
              {citizens && <span className="text-xs text-slate-500">{citizens.length} registered</span>}
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search citizens"
                placeholder="Search by name, email, unit or ID..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
          </div>
          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {!citizens && !error && <p role="status" className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading citizens...</p>}
            {visible.map((c) => (
              <button type="button" key={c.citizen_id} onClick={() => setSelectedId(c.citizen_id)} aria-pressed={selectedId === c.citizen_id}
                className={`w-full text-left p-4 flex items-center gap-3 ${selectedId === c.citizen_id ? 'bg-blue-50/60' : 'hover:bg-slate-50'}`}>
                <span className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">{initials(c.full_name)}</span>
                <span className="flex-1 min-w-0 space-y-1">
                  <span className="block text-xs font-semibold text-slate-900 truncate">{c.full_name}</span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-500"><Mail className="w-3 h-3 shrink-0" /><span className="truncate">{c.email}</span></span>
                  {c.unit_number && <span className="flex items-center gap-1 text-[11px] text-slate-400"><Home className="w-3 h-3" />Unit {c.unit_number}</span>}
                </span>
                <MessageSquarePlus className="w-4 h-4 text-blue-600 shrink-0" />
              </button>
            ))}
            {citizens && !visible.length && <div className="p-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
              <Users className="w-6 h-6 text-slate-300" />{citizens.length ? 'No citizens match your search.' : 'No citizens have registered yet.'}
            </div>}
          </div>
        </section>
        <div className="min-w-0 xl:col-span-3">
          {selected ? <Compose key={selected.citizen_id} citizen={selected} onStarted={onStarted} />
            : <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-xs text-slate-400">Select a citizen to start a conversation.</div>}
        </div>
      </div>
    </div>
  )
}
