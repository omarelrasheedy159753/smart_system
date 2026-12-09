import { useEffect, useRef, useState } from 'react'
import { Landmark, Loader2, Send } from 'lucide-react'
import ChatMessages from './ChatMessages'
import { getAdminMessages, sendAdminMessage } from '../api/adminMessagesApi'

// This provider's conversation with the city administration
export default function AdminChat() {
  const [messages, setMessages] = useState(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const data = await getAdminMessages()
        if (alive) { setMessages(data.messages); setError('') }
      } catch (err) { if (alive) setError(err.message) }
    }
    load()
    const timer = setInterval(load, 5000)
    return () => { alive = false; clearInterval(timer) }
  }, [])

  const count = messages?.length || 0
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }) }, [count])

  async function send() {
    const body = text.trim()
    if (!body || busy) return
    setBusy(true); setError('')
    try {
      const message = await sendAdminMessage(body)
      setText('')
      setMessages((m) => [...(m || []), message])
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col max-w-4xl">
      <div className="p-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center"><Landmark className="w-5 h-5" /></div>
        <div>
          <h2 className="text-base font-bold text-slate-900">City administration</h2>
          <p className="text-[11px] text-slate-500">Questions about permits, compliance, city notices or your account.</p>
        </div>
      </div>

      <div className="px-4 py-5 h-[420px] overflow-y-auto bg-slate-50/70">
        {messages === null
          ? <p className="flex items-center justify-center gap-2 text-xs text-slate-400 mt-24">{error || <><Loader2 className="w-4 h-4 animate-spin" /> Loading...</>}</p>
          : messages.length === 0
            ? <p className="text-center text-xs text-slate-400 mt-24">No messages yet. Write to the city administration below.</p>
            : <ChatMessages messages={messages} myRole="provider" otherName="City administration" endRef={endRef} />}
      </div>

      <div className="p-4 border-t border-slate-100 space-y-3">
        <textarea rows={2} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          aria-label="Message the city administration"
          placeholder="Message the city administration... (Enter to send, Shift+Enter for a new line)"
          className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
        {error && messages !== null && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        <div className="flex justify-end">
          <button disabled={busy || !text.trim()} onClick={send} className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold disabled:opacity-60">
            {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} Send
          </button>
        </div>
      </div>
    </div>
  )
}
