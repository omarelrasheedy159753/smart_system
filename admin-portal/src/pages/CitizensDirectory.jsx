import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import Pager from '../components/Pager'
import { Search, Download, ArrowUpRight, Clock, ShieldCheck, Loader2, Users } from 'lucide-react'
import { getCitizensData } from '../api/adminApi'
import { initials, avatarColor, shortDate, relativeDay, csvDownload, paginate, ACCOUNT_STATUS, citizenCode } from '../utils/format'

const PAGE_SIZE = 8

export default function CitizensDirectory() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [activity, setActivity] = useState('all')
  const [page, setPage] = useState({ key: '', n: 1 })

  useEffect(() => {
    let alive = true
    const load = () => getCitizensData().then((d) => { if (alive) { setData(d); setError('') } }).catch((err) => { if (alive) setError(err.message) })
    load()
    const timer = setInterval(load, 30000)
    return () => { alive = false; clearInterval(timer) }
  }, [])

  const citizens = useMemo(() => data?.citizens || [], [data])
  const q = search.trim().toLowerCase()
  const filtered = citizens.filter((c) => (tab === 'all' || c.account_status === tab)
    && (activity === 'all'
      || (activity === 'week' && c.active_this_week)
      || (activity === 'never' && !c.last_activity))
    && (!q || [c.full_name, c.email, c.phone, c.unit_number, c.national_id_number, citizenCode(c)].some((v) => v?.toLowerCase().includes(q))))

  const filterKey = [tab, search, activity].join('|')
  const paged = paginate(filtered, page.key === filterKey ? page.n : 1, PAGE_SIZE)
  const setPageN = (n) => setPage({ key: filterKey, n })

  function exportCsv() {
    csvDownload('citizens.csv', [
      ['ID', 'Name', 'Email', 'Phone', 'Unit', 'National ID', 'Status', 'Registered', 'Bookings', 'Issues reported', 'Messages', 'Last activity'],
      ...filtered.map((c) => [citizenCode(c), c.full_name, c.email, c.phone, c.unit_number, c.national_id_number, ACCOUNT_STATUS[c.account_status]?.label, c.created_at, c.bookings, c.issues, c.complaints, c.last_activity]),
    ])
  }

  const k = data?.counts
  const verifiedPct = k?.all ? Math.round((k.approved / k.all) * 100) : null
  const tabs = [['all', 'All citizens', k?.all], ['approved', 'Verified', k?.approved], ['pending', 'Pending verification', k?.pending], ['rejected', 'Rejected', k?.rejected]]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Citizens</h1>
            <p className="text-sm text-slate-500 mt-1">Manage registered residents, their verification and activity.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/citizens/approvals" className="px-3.5 py-2 bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 rounded-lg text-xs font-semibold flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" /> Pending approvals ({k ? k.pending : '–'})
            </Link>
            <button disabled={!filtered.length} onClick={exportCsv} className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm disabled:opacity-50">
              <Download className="w-3.5 h-3.5 text-slate-500" /> Export directory
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-slate-800">Citizen directory</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">{k ? k.all.toLocaleString() : '–'} citizens</span>
            </div>
            {k && (
              <div className="flex items-center gap-6 text-xs text-slate-500">
                <div><span className="font-semibold text-slate-800">{verifiedPct ?? 0}%</span> verified residents</div>
                <div className="w-px h-3 bg-slate-200" />
                <div><span className="font-semibold text-emerald-600">{k.active_week}</span> active this week</div>
              </div>
            )}
          </div>

          <div className="px-5 border-b border-slate-200/80 flex items-center gap-6 text-xs font-medium overflow-x-auto">
            {tabs.map(([v, label, n]) => (
              <button key={v} onClick={() => setTab(v)} className={`py-3 border-b-2 whitespace-nowrap ${tab === v ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                {label} · {n ?? '–'}
              </button>
            ))}
          </div>

          <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, phone, unit, national ID or citizen ID..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <select value={activity} onChange={(e) => setActivity(e.target.value)} aria-label="Activity" className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium">
              <option value="all">Any activity</option>
              <option value="week">Active this week</option>
              <option value="never">No activity yet</option>
            </select>
          </div>

          {error && <p role="alert" className="m-4 bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
          {!data && !error && <p className="p-6 flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading citizens...</p>}

          {data && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                  <tr>
                    <th className="py-3 px-5">Citizen</th>
                    <th className="py-3 px-5">Unit</th>
                    <th className="py-3 px-5">Email & phone</th>
                    <th className="py-3 px-5">Registered</th>
                    <th className="py-3 px-5">Activity</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paged.items.map((c) => {
                    const st = ACCOUNT_STATUS[c.account_status] || ACCOUNT_STATUS.pending
                    return (
                      <tr key={c.citizen_id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full font-bold flex items-center justify-center text-xs ${avatarColor(c.citizen_id)}`}>{initials(c.full_name)}</div>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 flex items-center gap-1">
                                <span className="truncate max-w-[220px]" title={c.full_name}>{c.full_name}</span>
                                {c.account_status === 'approved' && <ShieldCheck className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" aria-label="Verified" />}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono">{citizenCode(c)}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-slate-700 font-medium">{c.unit_number || '—'}</td>
                        <td className="py-3.5 px-5"><div className="text-slate-800">{c.email}</div><div className="text-[11px] text-slate-400">{c.phone || 'No phone'}</div></td>
                        <td className="py-3.5 px-5 text-slate-700">{shortDate(c.created_at)}</td>
                        <td className="py-3.5 px-5">
                          <div className="text-slate-700">{c.bookings} bookings · {c.issues} issues</div>
                          <div className="text-[11px] text-slate-400">{c.last_activity ? `Last: ${relativeDay(c.last_activity)}` : 'No activity yet'}</div>
                        </td>
                        <td className="py-3.5 px-5"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${st.className}`}><span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />{st.label}</span></td>
                        <td className="py-3.5 px-5 text-right">
                          {c.account_status === 'pending'
                            ? <Link to="/citizens/approvals" className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline">Review <ArrowUpRight className="w-3.5 h-3.5" /></Link>
                            : <Link to={`/citizens/${c.citizen_id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800">View Profile <ArrowUpRight className="w-3.5 h-3.5" /></Link>}
                        </td>
                      </tr>
                    )
                  })}
                  {paged.items.length === 0 && (
                    <tr><td colSpan={7} className="p-10 text-center text-xs text-slate-400">
                      <Users className="w-6 h-6 text-slate-300 mx-auto mb-2" />
                      {citizens.length ? 'No citizens match these filters.' : 'No citizens have registered yet.'}
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          {data && <Pager page={{ ...paged, total: filtered.length, onChange: setPageN }} label="citizens" />}
        </div>
      </div>
    </AdminLayout>
  )
}
