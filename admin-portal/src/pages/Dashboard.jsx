import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Briefcase, Calendar, MapPin, Bus, ArrowUpRight, AlertCircle, RefreshCw } from 'lucide-react'
import AdminLayout from '../layouts/AdminLayout'
import { AdminContext } from '../context/adminContext'
import { getDashboard } from '../api/adminApi'

const timeZone = 'Africa/Cairo'
const number = new Intl.NumberFormat('en-GB')
const activityTime = new Intl.DateTimeFormat('en-GB', { timeZone, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
const clockFormat = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' })
const cardClass = 'min-w-0 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs'

function StatusBadge({ status }) {
  const colour = ['completed', 'resolved', 'closed'].includes(status)
    ? 'bg-emerald-50 text-emerald-700'
    : ['in_progress', 'confirmed'].includes(status)
      ? 'bg-blue-50 text-blue-700'
      : ['cancelled', 'rejected'].includes(status)
        ? 'bg-rose-50 text-rose-700'
        : 'bg-amber-50 text-amber-700'
  const label = status ? status.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase()) : 'Unknown'
  return <span className={`inline-block whitespace-nowrap px-2 py-0.5 rounded text-[10px] font-semibold ${colour}`}>{label}</span>
}

export default function Dashboard() {
  const admin = useContext(AdminContext)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const [openedAt] = useState(() => new Date())

  useEffect(() => {
    let alive = true
    let controller
    let inFlight = false
    async function load() {
      if (inFlight) return
      inFlight = true
      controller = new AbortController()
      try {
        const dashboard = await getDashboard({ signal: controller.signal })
        if (alive) { setData(dashboard); setError('') }
      } catch (err) {
        if (alive) setError(err.message)
      } finally {
        inFlight = false
      }
    }
    const refreshVisible = () => { if (document.visibilityState === 'visible') load() }
    load()
    const timer = setInterval(refreshVisible, 30000)
    document.addEventListener('visibilitychange', refreshVisible)
    return () => {
      alive = false
      controller?.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshVisible)
    }
  }, [attempt])

  const updatedAt = data ? new Date(data.generated_at) : openedAt
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', hourCycle: 'h23' }).format(updatedAt))
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const stats = data ? [
    { label: 'Citizens', value: data.citizens.total, detail: `${number.format(data.citizens.new_this_month)} new this month`, Icon: Users, colour: 'text-emerald-600' },
    { label: 'Providers', value: data.providers.total, detail: 'Registered service providers', Icon: Briefcase, colour: 'text-slate-500' },
    { label: 'Active requests', value: data.requests.active, detail: `${number.format(data.requests.scheduled_today)} scheduled for today`, Icon: Calendar, colour: 'text-blue-600' },
    { label: 'Unresolved issues', value: data.issues.unresolved, detail: `${number.format(data.issues.awaiting_response)} awaiting a response`, Icon: MapPin, colour: 'text-amber-600' },
    { label: 'Transport alerts', value: data.transport.delayed + data.transport.cancelled, detail: `${number.format(data.transport.delayed)} delays · ${number.format(data.transport.cancelled)} cancellations today`, Icon: Bus, colour: 'text-rose-500' },
  ] : []
  const chartMax = data ? Math.max(1, ...data.service_chart.map((m) => Math.max(m.requests, m.completed))) : 1
  const hasBookings = data?.service_chart.some((m) => m.requests > 0)
  const issueStatus = data?.issue_status
  const resolvedPercent = issueStatus?.total ? issueStatus.resolved / issueStatus.total * 100 : 0
  const progressPercent = issueStatus?.total ? issueStatus.in_progress / issueStatus.total * 100 : 0
  const donut = issueStatus?.total
    ? `conic-gradient(#10b981 0% ${resolvedPercent}%, #2563eb ${resolvedPercent}% ${resolvedPercent + progressPercent}%, #fbbf24 ${resolvedPercent + progressPercent}% 100%)`
    : '#e2e8f0'
  const attention = data ? [
    data.transport.delayed + data.transport.cancelled > 0 && { key: 'transport', title: `${number.format(data.transport.delayed + data.transport.cancelled)} transport alerts today`, detail: `${number.format(data.transport.delayed)} delayed trips · ${number.format(data.transport.cancelled)} cancelled trips` },
    data.issues.awaiting_response > 0 && { key: 'issues', title: `${number.format(data.issues.awaiting_response)} city issues awaiting a response`, detail: 'Open city reports that have not moved into progress' },
    data.citizens.pending_approval > 0 && { key: 'approvals', title: `${number.format(data.citizens.pending_approval)} citizen applications to review`, detail: 'Waiting for an approval decision', href: '/citizens/approvals' },
    data.unread.citizens > 0 && { key: 'citizens', title: `${number.format(data.unread.citizens)} unread citizen messages`, detail: 'Messages sent to the city administration', href: '/messages/citizens' },
    data.unread.providers > 0 && { key: 'providers', title: `${number.format(data.unread.providers)} unread provider messages`, detail: 'Direct messages from service providers', href: '/messages/providers' },
  ].filter(Boolean) : []

  return (
    <AdminLayout>
      <div className="w-full min-w-0 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">City at a glance</h1>
            <p className="text-xs text-slate-500 mt-1">
              {greeting}, {admin?.full_name || 'Administrator'}. Here's what's happening across the city today.
            </p>
          </div>
        </div>

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <p>{data ? 'The dashboard could not refresh. Showing the last successful update. ' : 'The dashboard could not load. '}{error}</p>
          </div>
        )}

        {!data && !error && <div role="status" className={`${cardClass} text-sm text-slate-500`}>Loading dashboard...</div>}

        {data && <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
            {stats.map(({ label, value, detail, Icon, colour }) => (
              <div key={label} className="min-w-0 bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
                <div className="flex items-center justify-between gap-2 text-slate-500 text-xs mb-1.5">
                  <span className="font-medium">{label}</span><Icon className="w-4 h-4 shrink-0 text-blue-500" />
                </div>
                <div className="text-2xl font-bold text-slate-900">{number.format(value)}</div>
                <div className={`text-[11px] mt-1 font-medium ${colour}`}>{detail}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className={`${cardClass} lg:col-span-2 space-y-4`} aria-labelledby="service-chart-title">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="service-chart-title" className="text-sm font-bold text-slate-900">Service requests</h2>
                  <p className="text-[11px] text-slate-400">Requests by booking month, with their current completed count.</p>
                </div>
                <span className="shrink-0 text-xs text-slate-400">Last 6 months</span>
              </div>
              <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-blue-600 rounded-sm" />Requests</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm" />Completed</span>
              </div>
              {!hasBookings && <p className="text-xs text-slate-500">No service requests in the last six months.</p>}
              <div className="flex h-48 items-end gap-2 border-b border-slate-100 px-1 pt-4 sm:gap-4" aria-hidden="true">
                {data.service_chart.map((item) => (
                  <div key={item.month} className="min-w-0 flex-1 flex flex-col items-center h-full justify-end">
                    <div className="flex h-36 w-full items-end justify-center gap-1" title={`${item.month}: ${item.requests} requests, ${item.completed} completed`}>
                      <div className="w-3 sm:w-4 bg-blue-600 rounded-t-sm" style={{ height: `${item.requests / chartMax * 100}%` }} />
                      <div className="w-3 sm:w-4 bg-emerald-500 rounded-t-sm" style={{ height: `${item.completed / chartMax * 100}%` }} />
                    </div>
                    <span className="mt-1 text-[10px] text-slate-600">{number.format(item.requests)} / {number.format(item.completed)}</span>
                    <span className="text-[11px] font-semibold text-slate-500 mt-1">{item.label}</span>
                  </div>
                ))}
              </div>
              <table className="sr-only">
                <caption>Service requests and currently completed bookings by month</caption>
                <thead><tr><th>Month</th><th>Requests</th><th>Completed</th></tr></thead>
                <tbody>{data.service_chart.map((m) => <tr key={m.month}><th>{m.month}</th><td>{m.requests}</td><td>{m.completed}</td></tr>)}</tbody>
              </table>
            </section>

            <section className={`${cardClass} space-y-4`} aria-labelledby="issues-chart-title">
              <div>
                <h2 id="issues-chart-title" className="text-sm font-bold text-slate-900">City issues by status</h2>
                <p className="text-[11px] text-slate-400">{number.format(issueStatus.total)} reports received this month</p>
              </div>
              <div className="flex items-center justify-center py-2">
                <div className="w-36 h-36 rounded-full p-2" style={{ background: donut }}>
                  <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-slate-900">{number.format(issueStatus.total)}</span>
                    <span className="text-[10px] text-slate-400 font-medium">total reports</span>
                  </div>
                </div>
              </div>
              <div className="space-y-2 pt-1 text-xs">
                {[
                  { label: 'Resolved / closed', value: issueStatus.resolved, colour: 'bg-emerald-500' },
                  { label: 'In progress', value: issueStatus.in_progress, colour: 'bg-blue-600' },
                  { label: 'Open', value: issueStatus.open, colour: 'bg-amber-400' },
                ].map(({ label, value, colour }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600 font-medium"><span className={`w-2.5 h-2.5 rounded-full ${colour}`} />{label}</span>
                    <span className="font-bold text-slate-800">{number.format(value)}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className={`${cardClass} lg:col-span-2 space-y-4`} aria-labelledby="activity-title">
              <div className="flex items-center justify-between gap-3">
                <h2 id="activity-title" className="text-sm font-bold text-slate-900">Recent activity</h2>
                {data.recent_activity.length > 5 && <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}
                  className="text-xs text-blue-600 font-semibold hover:underline flex items-center gap-1">
                  {showAll ? 'Show less' : 'View latest 20'}<ArrowUpRight className="w-3.5 h-3.5" />
                </button>}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead><tr className="border-b border-slate-100 text-slate-400">
                    <th scope="col" className="pb-3 pr-4 font-semibold">Activity</th>
                    <th scope="col" className="pb-3 pr-4 font-semibold">Reference</th>
                    <th scope="col" className="pb-3 pr-4 font-semibold">Status</th>
                    <th scope="col" className="pb-3 font-semibold text-right">Time</th>
                  </tr></thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {data.recent_activity.slice(0, showAll ? 20 : 5).map((item) => (
                      <tr key={item.key} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3 pr-4 font-medium text-slate-900">{item.description}</td>
                        <td className="py-3 pr-4 whitespace-nowrap font-semibold">
                          {item.href ? <Link to={item.href} className="text-blue-600 hover:underline">#{item.reference}</Link> : `#${item.reference}`}
                        </td>
                        <td className="py-3 pr-4"><StatusBadge status={item.status} /></td>
                        <td className="py-3 text-right text-slate-400 font-medium whitespace-nowrap">
                          {item.occurred_at ? <time dateTime={item.occurred_at}>{activityTime.format(new Date(item.occurred_at))}</time> : '—'}
                        </td>
                      </tr>
                    ))}
                    {!data.recent_activity.length && <tr><td colSpan={4} className="py-8 text-center text-slate-500">No recent activity yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className={`${cardClass} space-y-4`} aria-labelledby="attention-title">
              <div className="flex items-center justify-between">
                <h2 id="attention-title" className="text-sm font-bold text-slate-900">Needs your attention</h2>
                <AlertCircle className="w-4 h-4 text-amber-500" />
              </div>
              {attention.length ? <div className="divide-y divide-slate-100 text-xs">
                {attention.map((item) => (
                  <div key={item.key} className="flex items-start gap-2.5 py-3 first:pt-0 last:pb-0">
                    <span className="w-2 h-2 rounded-full bg-blue-600 mt-1 shrink-0" />
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900">
                        {item.href ? <Link to={item.href} className="hover:text-blue-600 hover:underline">{item.title}</Link> : item.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div> : <p className="py-4 text-xs text-slate-500">No items currently need your attention.</p>}
            </section>
          </div>
        </>}
      </div>
    </AdminLayout>
  )
}
