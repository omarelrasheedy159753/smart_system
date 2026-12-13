import { useEffect, useRef, useState } from 'react'
import { Check, CheckCheck, Loader2, LockKeyhole, Send } from 'lucide-react'

const time = (value) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
const day = (value) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value))

export default function DirectChat({ chatId, api, role, onUpdated }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [limit, setLimit] = useState(100)
  const viewport = useRef(null)
  const sendBusy = useRef(false)
  const pendingRead = useRef(new Set())
  const messageKey = useRef(null)
  const firstLoad = useRef(true)
  const sendForm = useRef(null)

  useEffect(() => {
    let cancelled = false
    let busy = false
    async function load() {
      if (busy || document.visibilityState !== 'visible') return
      busy = true
      try {
        const result = await api.getMessages(chatId, limit)
        if (!cancelled) {
          const pane = viewport.current
          const atBottom = !pane || pane.scrollHeight - pane.scrollTop - pane.clientHeight < 100
          setData(result)
          if (firstLoad.current || atBottom) requestAnimationFrame(() => { if (!cancelled && viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight })
          firstLoad.current = false
          setError('')
        }
      } catch (err) { if (!cancelled) setError(err.message) }
      finally { busy = false }
    }
    load()
    const timer = setInterval(load, 2000)
    window.addEventListener('focus', load)
    document.addEventListener('visibilitychange', load)
    return () => { cancelled = true; clearInterval(timer); window.removeEventListener('focus', load); document.removeEventListener('visibilitychange', load) }
  }, [api, chatId, limit])

  // Only incoming messages visible in the focused chat receive a read receipt.
  useEffect(() => {
    const pane = viewport.current
    if (!pane || !data) return undefined
    let cancelled = false
    const visible = new Set()
    async function markVisible() {
      if (document.visibilityState !== 'visible' || !document.hasFocus()) return
      const ids = [...visible].filter((id) => !pendingRead.current.has(id))
      if (!ids.length) return
      ids.forEach((id) => pendingRead.current.add(id))
      try {
        const receipts = await api.markRead(chatId, ids)
        if (!cancelled && receipts.length) {
          const read = new Map(receipts.map((receipt) => [receipt.message_id, receipt.read_at]))
          setData((current) => ({ ...current, messages: current.messages.map((message) => read.has(message.message_id) ? { ...message, read_at: read.get(message.message_id) } : message) }))
          onUpdated?.()
        }
      } catch (err) { if (!cancelled) setError(err.message) }
      finally { ids.forEach((id) => pendingRead.current.delete(id)) }
    }
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const id = Number(entry.target.dataset.messageId)
        if (entry.isIntersecting) visible.add(id)
        else visible.delete(id)
      }
      markVisible()
    }, { root: pane, threshold: 0.1 })
    pane.querySelectorAll('[data-unread="true"]').forEach((element) => observer.observe(element))
    window.addEventListener('focus', markVisible)
    document.addEventListener('visibilitychange', markVisible)
    return () => { cancelled = true; observer.disconnect(); window.removeEventListener('focus', markVisible); document.removeEventListener('visibilitychange', markVisible) }
  }, [data, api, chatId, role, onUpdated])

  async function send(event) {
    event.preventDefault()
    const body = draft.trim()
    if (!body || sendBusy.current || !data?.chat.can_send) return
    sendBusy.current = true
    setSending(true)
    setError('')
    if (messageKey.current?.body !== body) messageKey.current = { body, id: crypto.randomUUID() }
    try {
      const message = await api.sendMessage(chatId, body, messageKey.current.id)
      setData((current) => ({ ...current, messages: [...current.messages.filter((item) => item.message_id !== message.message_id), message].sort((a, b) => a.message_id - b.message_id) }))
      setDraft('')
      messageKey.current = null
      onUpdated?.()
      requestAnimationFrame(() => { if (viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight })
    } catch (err) { setError(err.message) }
    finally { sendBusy.current = false; setSending(false) }
  }

  const chat = data?.chat
  const messages = data?.messages || []
  return <section aria-label="Private conversation" className="bg-white border border-slate-200 rounded-xl flex flex-col h-[calc(100vh-11rem)] min-h-[28rem] overflow-hidden">
    <header className="px-5 py-4 border-b border-slate-100 flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">{(role === 'provider' ? chat?.employee_name : chat?.provider_name)?.split(/\s+/).slice(0,2).map((word)=>word[0]).join('') || '…'}</div><div><h2 className="font-bold text-slate-900 text-sm">{role === 'provider' ? chat?.employee_name || 'Loading chat...' : chat?.provider_name || 'Loading chat...'}</h2><p className="flex items-center gap-1 text-[11px] text-slate-400"><LockKeyhole size={11}/> Private conversation · Cairo time</p></div></header>
    {error && <p role="alert" className="mx-4 mt-3 bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
    <div ref={viewport} role="log" aria-label="Chat messages" aria-live="polite" className="flex-1 overflow-y-auto bg-slate-50/70 px-4 py-5 space-y-3">
      {!data && !error && <p className="flex items-center justify-center gap-2 text-xs text-slate-400"><Loader2 size={14} className="animate-spin"/> Loading messages...</p>}
      {messages.length >= limit && limit < 500 && <button type="button" onClick={() => setLimit((value) => Math.min(500, value + 100))} className="block mx-auto text-xs text-blue-600">Load earlier messages</button>}
      {data && !messages.length && <p className="text-center text-xs text-slate-400 py-10">No messages yet. Start your conversation.</p>}
      {messages.map((message, index) => {
        const own = message.sender_role === role
        return <div key={message.message_id}>
          {(index === 0 || day(messages[index - 1].created_at) !== day(message.created_at)) && <p className="text-center text-[10px] text-slate-400 my-4">{day(message.created_at)}</p>}
          <div className={`flex ${own ? 'justify-end' : 'justify-start'}`}><div data-message-id={message.message_id} data-unread={!own && !message.read_at ? 'true' : 'false'} className={`max-w-[85%] rounded-2xl px-4 py-2.5 border ${own ? 'bg-emerald-50 border-emerald-100 rounded-tr-sm' : 'bg-white border-slate-200 rounded-tl-sm'}`}><p className="text-sm text-slate-800 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{message.body}</p><div className="flex justify-end items-center gap-2 mt-1.5 text-[10px] text-slate-400"><time dateTime={message.created_at}>{time(message.created_at)}</time>{own && (message.read_at ? <span aria-label="Seen" title={`Seen ${day(message.read_at)} at ${time(message.read_at)}`} className="inline-flex items-center gap-1 text-blue-600"><CheckCheck size={14}/> Seen</span> : <span aria-label="Sent, not seen" className="inline-flex items-center gap-1"><Check size={14}/> Sent</span>)}</div></div></div>
        </div>
      })}
    </div>
    <form ref={sendForm} onSubmit={send} className="border-t border-slate-100 p-4 flex gap-3 items-end"><textarea aria-label="Private message" rows={2} maxLength={4000} value={draft} onChange={(event) => setDraft(event.target.value)} disabled={!chat?.can_send || sending} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); sendForm.current?.requestSubmit() } }} placeholder={chat?.can_send === false ? 'This employee account is inactive.' : 'Type a message...'} className="flex-1 min-w-0 resize-none px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:bg-slate-50"/><button disabled={!draft.trim() || sending || !chat?.can_send} aria-label="Send private message" className="bg-blue-600 text-white px-4 py-3 rounded-xl disabled:opacity-40">{sending ? <Loader2 size={17} className="animate-spin"/> : <Send size={17}/>}</button></form>
  </section>
}
