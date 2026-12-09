import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckSquare, Clock, AlertTriangle, Users, FileText, Loader2 } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import { getPerformance } from '../api/tasksApi'
import { downloadCsv } from '../utils/taskFormat'

const COMPLETION_TARGET = 90
const ON_TIME_TARGET = 95

const fmtPct = (v) => (v == null ? '—' : `${v}%`)
const monthLabel = (m, style = 'long') => new Intl.DateTimeFormat('en-GB', { month: style, year: style === 'long' ? 'numeric' : undefined, timeZone: 'UTC' })
  .format(new Date(`${m}-01T00:00:00Z`))

function currentMonth() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit' }).format(new Date())
}

function lastMonths(count) {
  const [y, m] = currentMonth().split('-').map(Number)
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - i, 1))
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
  })
}

function Change({ now, before, label }) {
  if (now == null || before == null) return <p className="text-[11px] text-slate-400 mt-2">No data for {label} to compare</p>
  const diff = Math.round((now - before) * 10) / 10
  const up = diff >= 0
  return <p className={`text-[11px] font-medium mt-2 ${up ? 'text-emerald-600' : 'text-rose-600'}`}>{up ? '↑' : '↓'} {Math.abs(diff)}% vs {label}</p>
}

export default function EmployeePerformance() {
  const months = useMemo(() => lastMonths(12), [])
  const [month, setMonth] = useState(months[0])
  const [loaded, setLoaded] = useState({ month: null, data: null, error: '' })

  useEffect(() => {
    let cancelled = false
    getPerformance(month)
      .then((data) => { if (!cancelled) setLoaded({ month, data, error: '' }) })
      .catch((err) => { if (!cancelled) setLoaded({ month, data: null, error: err.message }) })
    return () => { cancelled = true }
  }, [month])

  const data = loaded.month === month ? loaded.data : null
  const error = loaded.month === month ? loaded.error : ''
  const s = data?.summary
  const prevLabel = monthLabel(months[months.indexOf(month) + 1] || month, 'long').split(' ')[0]

  function report() {
    downloadCsv(`performance-${month}.csv`, [
      ['Month', monthLabel(month)],
      ['Task completion', fmtPct(s.completion_rate)], ['On-time completion', fmtPct(s.on_time_rate)],
      ['Open tasks', s.open_tasks], ['Overdue tasks', s.overdue_tasks], ['Team utilization', fmtPct(s.utilization)],
      [],
      ['Employee', 'Role', 'Tasks completed', 'Tasks due', 'Completion', 'On-time rate', 'Open tasks', 'Overdue'],
      ...data.scorecard.map((e) => [e.full_name, e.job_title, e.completed, e.total, fmtPct(e.completion_rate), fmtPct(e.on_time_rate), e.open_tasks, e.overdue]),
    ])
  }

  const maxBar = 100
  const kpis = s ? [
    { label: 'Task completion', value: fmtPct(s.completion_rate), icon: CheckSquare, extra: <Change now={s.completion_rate} before={s.previous_completion_rate} label={prevLabel} /> },
    { label: 'On-time completion', value: fmtPct(s.on_time_rate), icon: Clock, extra: <Change now={s.on_time_rate} before={s.previous_on_time_rate} label={prevLabel} /> },
    { label: 'Overdue tasks', value: s.overdue_tasks, icon: AlertTriangle, extra: <p className="text-[11px] text-slate-400 mt-2">{s.open_tasks} open tasks in total</p> },
    { label: 'Team utilization', value: fmtPct(s.utilization), icon: Users, extra: <p className="text-[11px] text-slate-400 mt-2">{s.busy_employees} of {s.active_employees} active staff have open tasks</p> },
  ] : []

  return (
    <ProviderLayout title="Performance" breadcrumb="Employees">
      <div className="space-y-6 max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Employee performance</h1>
            <p className="text-xs text-slate-500 mt-1">Team productivity from the task board: what was due, what got done, and on time.</p>
          </div>
          <div className="flex items-center gap-3">
            <select aria-label="Month" value={month} onChange={(e) => setMonth(e.target.value)} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </select>
            <button disabled={!data} onClick={report} className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold">
              <FileText className="w-3.5 h-3.5" /> Download report
            </button>
          </div>
        </div>

        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        {!data && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading performance...</p>}

        {data && <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map(({ label, value, icon: Icon, extra }) => (
              <div key={label} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs text-slate-500"><span>{label}</span><Icon className="w-4 h-4 text-blue-600" /></div>
                <p className="text-2xl font-bold text-slate-900 mt-2">{value}</p>
                {extra}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">Completion rate trend (%)</h2>
                <span className="text-xs text-blue-600">Last 6 months</span>
              </div>
              <div className="flex items-end gap-4 h-48 border-b border-slate-100">
                {data.trend.map((t) => {
                  const selected = t.month === month
                  return (
                    <div key={t.month} className="flex-1 flex flex-col items-center justify-end h-full gap-1" title={`${t.total} tasks due`}>
                      <span className="text-[10px] font-semibold text-slate-500">{t.completion_rate ?? '—'}</span>
                      <div className={`w-full max-w-14 rounded-t-md ${selected ? 'bg-blue-600' : 'bg-blue-200'}`}
                        style={{ height: `${Math.max(t.completion_rate ?? 0, t.completion_rate == null ? 0 : 2) / maxBar * 85}%` }} />
                    </div>
                  )
                })}
              </div>
              <div className="flex gap-4 mt-2">
                {data.trend.map((t) => <span key={t.month} className="flex-1 text-center text-[11px] text-slate-500">{monthLabel(t.month, 'short')}</span>)}
              </div>
              <p className="text-[11px] text-slate-400 mt-4">Target: {COMPLETION_TARGET}% · Months without tasks due show “—”.</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
              <h2 className="text-sm font-bold text-slate-900">Team goals</h2>
              {[
                ['On-time completion', s.on_time_rate, ON_TIME_TARGET],
                ['Task completion', s.completion_rate, COMPLETION_TARGET],
              ].map(([label, value, target]) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-700">{label}</span>
                    <span className={`font-semibold ${value != null && value >= target ? 'text-emerald-600' : 'text-amber-600'}`}>{fmtPct(value)} / {target}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${value != null && value >= target ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${Math.min(100, value ?? 0)}%` }} />
                  </div>
                </div>
              ))}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                <p className="text-xs font-bold text-slate-900">{monthLabel(month)} report</p>
                <button onClick={report} className="text-xs text-blue-600 mt-1">Download as CSV →</button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between p-5">
              <h2 className="text-sm font-bold text-slate-900">Employee scorecard</h2>
              <Link to="/employees/directory" className="text-xs text-blue-600">View all {data.scorecard.length} employees →</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="text-left text-slate-500 bg-slate-50 border-y border-slate-100">
                  <tr>{['Employee', 'Role', 'Tasks completed', 'Completion', 'On-time rate', 'Open / overdue', ''].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.scorecard.map((e) => (
                    <tr key={e.employee_id}>
                      <td className="px-5 py-3 font-semibold text-slate-900">{e.full_name}{e.account_status !== 'active' && <span className="ml-1 text-[10px] text-slate-400">(inactive)</span>}</td>
                      <td className="px-5 py-3 text-slate-600">{e.job_title}</td>
                      <td className="px-5 py-3 text-slate-700">{e.completed} / {e.total}</td>
                      <td className="px-5 py-3 text-slate-700">{fmtPct(e.completion_rate)}</td>
                      <td className="px-5 py-3 text-slate-700">{fmtPct(e.on_time_rate)}</td>
                      <td className={`px-5 py-3 ${e.overdue ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>{e.open_tasks} / {e.overdue}</td>
                      <td className="px-5 py-3 text-right"><Link to={`/employees/${e.employee_id}`} className="text-blue-600">View →</Link></td>
                    </tr>
                  ))}
                  {data.scorecard.length === 0 && <tr><td colSpan={7} className="px-5 py-6 text-center text-slate-400">No employees yet. <Link to="/employees/directory" className="text-blue-600">Add employees</Link> and assign tasks to see their performance.</td></tr>}
                </tbody>
              </table>
            </div>
            <p className="px-5 py-3 text-[11px] text-slate-400 border-t border-slate-100">Based on tasks due in {monthLabel(month)} (or created then, when they have no due date) · on time = finished before its due time.</p>
          </div>
        </>}
      </div>
    </ProviderLayout>
  )
}
