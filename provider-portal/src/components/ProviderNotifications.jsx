import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Briefcase, ChevronRight, Landmark, MessageSquare, Users } from 'lucide-react'
import { apiRequest } from '../api/client'

const sources = [
  { key: 'pending_bookings', label: 'Pending service requests', to: '/services/requests', icon: Briefcase },
  { key: 'citizen_messages', label: 'Unread citizen messages', to: '/messages', icon: MessageSquare },
  { key: 'admin_messages', label: 'Unread city administration messages', to: '/messages?with=admin', icon: Landmark },
  { key: 'employee_messages', label: 'Unread employee messages', to: '/employees/communication', icon: Users },
]

export default function ProviderNotifications() {
  const [open, setOpen] = useState(false)
  const [counts, setCounts] = useState(null)
  const [failed, setFailed] = useState(false)
  const panelId = useId()
  const wrapper = useRef(null)
  const bell = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    let loading = false

    async function refresh() {
      if (loading || document.visibilityState !== 'visible') return
      loading = true
      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(10000)])
        const data = await apiRequest('/provider/notifications', { signal })
        if (!controller.signal.aborted) {
          setCounts(data.counts)
          setFailed(false)
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true)
      } finally {
        loading = false
      }
    }

    refresh()
    const timer = window.setInterval(refresh, 3000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      controller.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    function closeOnOutsideClick(event) {
      if (!wrapper.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [open])

  const active = sources.filter(({ key }) => counts?.[key] > 0)
  const total = active.reduce((sum, { key }) => sum + counts[key], 0)

  return (
    <div
      ref={wrapper}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          bell.current.focus()
        }
      }}
    >
      <button
        ref={bell}
        type="button"
        aria-label={total > 0 ? `Notifications, ${total} ${total === 1 ? 'item' : 'items'}` : 'Notifications'}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="relative rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {total > 0 && (
          <span aria-hidden="true" className="absolute -top-1 -right-1.5 min-w-4 rounded-full bg-blue-600 px-1 text-center text-[9px] font-bold text-white ring-2 ring-white">
            {total > 99 ? '99+' : total}
          </span>
        )}
      </button>
      {open && (
        <section id={panelId} aria-label="Notifications" className="absolute right-0 top-full mt-3 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white shadow-lg">
          <h2 className="border-b border-slate-100 px-4 py-3 text-sm font-semibold text-slate-900">Notifications</h2>
          {failed && <p role="status" className="px-4 py-3 text-xs text-amber-800">Couldn’t refresh notifications. Trying again shortly.</p>}
          {!failed && !counts && <p role="status" className="px-4 py-4 text-xs text-slate-500">Loading notifications…</p>}
          {!failed && counts && !total && <p role="status" className="px-4 py-4 text-xs text-slate-500">No pending requests or unread messages.</p>}
          {active.length > 0 && (
            <ul className="p-2">
              {active.map(({ key, label, to, icon: Icon }) => (
                <li key={key}>
                  <Link to={to} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg p-2.5 text-xs text-slate-700 hover:bg-slate-50">
                    <Icon size={15} className="shrink-0 text-blue-600" aria-hidden="true" />
                    <span className="flex-1 font-medium">{label}</span>
                    <span className="rounded-full bg-blue-50 px-1.5 font-semibold text-blue-700">{counts[key]}</span>
                    <ChevronRight size={13} className="shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
