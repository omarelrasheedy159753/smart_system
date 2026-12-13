import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Check, CheckCheck, Users, MessageSquare, Briefcase, MapPin, RefreshCw, Loader2, ArrowUpRight } from 'lucide-react'
import AdminLayout from '../layouts/AdminLayout'
import { getNotifications, markNotificationRead, markAllNotificationsRead } from '../api/adminApi'

const types = {
  citizen_registration: { label: 'Citizen registration', Icon: Users, colour: 'bg-amber-50 text-amber-700' },
  citizen_message: { label: 'Citizen message', Icon: MessageSquare, colour: 'bg-blue-50 text-blue-700' },
  provider_message: { label: 'Provider message', Icon: Briefcase, colour: 'bg-emerald-50 text-emerald-700' },
  city_issue: { label: 'City report', Icon: MapPin, colour: 'bg-rose-50 text-rose-700' },
}
const date = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export default function Notifications() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    let inFlight = false
    const controller = new AbortController()
    async function load() {
      if (inFlight) return
      inFlight = true
      try {
        const result = await getNotifications(filter, page, { signal: controller.signal })
        if (alive) {
          if (page > 1 && !result.notifications.length) setPage((p) => p - 1)
          else setData(result)
          setError('')
        }
      } catch (err) { if (alive) setError(err.message) }
      finally { inFlight = false }
    }
    const visible = () => { if (document.visibilityState === 'visible') load() }
    load()
    const timer = setInterval(visible, 15000)
    document.addEventListener('visibilitychange', visible)
    return () => {
      alive = false
      controller.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [filter, page, attempt])

  function changeFilter(value) {
    if (filter === value) return
    setFilter(value)
    setPage(1)
    setData(null)
    setError('')
  }

  async function read(notification, open = false) {
    if (busy) return
    setBusy(String(notification.notification_id))
    setError('')
    try {
      if (!notification.read_at) await markNotificationRead(notification.notification_id)
      if (open) navigate(notification.href)
      else setAttempt((a) => a + 1)
    } catch (err) { setError(err.message) }
    finally { setBusy('') }
  }

  async function readAll() {
    if (busy) return
    setBusy('all')
    setError('')
    try {
      await markAllNotificationsRead()
      setAttempt((a) => a + 1)
    } catch (err) { setError(err.message) }
    finally { setBusy('') }
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1
  return (
    <AdminLayout>
      <div className="w-full min-w-0 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Notifications</h1>
            <p className="text-sm text-slate-500 mt-1">Registrations, incoming messages and new city reports.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setAttempt((a) => a + 1)} disabled={!!busy}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
            <button type="button" onClick={readAll} disabled={!!busy || !data?.unread}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50">
              {busy === 'all' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCheck className="w-4 h-4" />} Mark all as read
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2" aria-label="Notification filters">
          {['all', 'unread'].map((value) => <button key={value} type="button" onClick={() => changeFilter(value)} aria-pressed={filter === value}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${filter === value ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-600'}`}>
            {value === 'all' ? 'All notifications' : `Unread${data ? ` (${data.unread})` : ''}`}
          </button>)}
        </div>

        {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-xl border border-rose-200 bg-rose-50 text-sm text-rose-700">
          <p>{data ? 'Notifications could not refresh. Showing the last update. ' : ''}{error}</p>
          <button type="button" onClick={() => setAttempt((a) => a + 1)} className="font-semibold underline">Try again</button>
        </div>}

        {!data && !error && <p role="status" className="flex items-center gap-2 py-8 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading notifications...</p>}

        {data && <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="divide-y divide-slate-100">
            {data.notifications.map((n) => {
              const { Icon, label, colour } = types[n.event_type] || { Icon: Bell, label: 'Notification', colour: 'bg-slate-100 text-slate-600' }
              return <article key={n.notification_id} data-notification-id={n.notification_id} data-unread={!n.read_at}
                className={`flex items-start gap-3 p-4 sm:p-5 ${n.read_at ? '' : 'bg-blue-50/40'}`}>
                <div className={`flex items-center justify-center w-10 h-10 rounded-xl shrink-0 ${colour}`}><Icon className="w-5 h-5" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    <span className="font-semibold">{label}</span>
                    <time dateTime={n.created_at}>{date.format(new Date(n.created_at))}</time>
                    {!n.read_at && <span className="rounded-full bg-blue-100 px-2 py-0.5 text-blue-700 font-semibold">Unread</span>}
                  </div>
                  <button type="button" onClick={() => read(n, true)} disabled={!!busy}
                    className="mt-1 text-left text-sm font-semibold text-slate-900 hover:text-blue-700 disabled:opacity-60 break-words">
                    {n.title}<ArrowUpRight className="inline-block w-3.5 h-3.5 ml-1 align-text-bottom" />
                  </button>
                  <p className="text-xs text-slate-500 mt-1 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{n.body}</p>
                </div>
                {!n.read_at && <button type="button" onClick={() => read(n)} disabled={!!busy}
                  aria-label={`Mark notification ${n.notification_id} as read`} title="Mark as read"
                  className="p-2 rounded-lg text-slate-400 hover:bg-blue-100 hover:text-blue-700 disabled:opacity-50">
                  {busy === String(n.notification_id) ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                </button>}
              </article>
            })}
            {!data.notifications.length && <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <Bell className="w-9 h-9 text-slate-300" />
              <h2 className="text-sm font-semibold text-slate-800">{filter === 'unread' ? 'You’re all caught up' : 'No notifications yet'}</h2>
              <p className="text-xs text-slate-500">{filter === 'unread' ? 'You have no unread notifications.' : 'New registrations, messages and city reports will appear here.'}</p>
            </div>}
          </div>
          {data.total > 0 && <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-slate-100 text-xs text-slate-500">
            <span>{data.total} notification{data.total === 1 ? '' : 's'} · Page {page} of {pages}</span>
            <div className="flex items-center gap-2">
              <button type="button" disabled={page === 1 || !!busy} onClick={() => { setPage((p) => p - 1); setData(null) }} className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40">Previous</button>
              <button type="button" disabled={page >= pages || !!busy} onClick={() => { setPage((p) => p + 1); setData(null) }} className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40">Next</button>
            </div>
          </div>}
        </div>}
      </div>
    </AdminLayout>
  )
}
