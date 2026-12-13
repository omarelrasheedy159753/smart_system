import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import Pager from '../components/Pager'
import AddProviderModal from '../components/AddProviderModal'
import { Search, Download, ArrowUpRight, Star, Loader2, Briefcase, MessageSquare, Plus } from 'lucide-react'
import { getProvidersData } from '../api/adminApi'
import { initials, avatarColor, csvDownload, paginate } from '../utils/format'

const PAGE_SIZE = 8

export default function ProvidersDirectory() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')
  const [category, setCategory] = useState('all')
  const [performance, setPerformance] = useState('all')
  const [page, setPage] = useState({ key: '', n: 1 })
  const [addModalOpen, setAddModalOpen] = useState(false)

  useEffect(() => {
    let alive = true
    const load = () => getProvidersData().then((d) => { if (alive) { setData(d); setError('') } }).catch((err) => { if (alive) setError(err.message) })
    load()
    const timer = setInterval(load, 30000)
    return () => { alive = false; clearInterval(timer) }
  }, [])

  const providers = useMemo(() => data?.providers || [], [data])
  const categories = useMemo(() => [...new Set(providers.flatMap((p) => [...p.categories, ...(p.is_transport ? ['Transportation'] : [])]))].sort(), [providers])

  const q = search.trim().toLowerCase()
  const filtered = providers.filter((p) => {
    if (tab === 'services' && !p.has_services) return false
    if (tab === 'transportation' && !p.is_transport) return false
    if (category !== 'all' && !p.category.split(', ').includes(category)) return false
    if (performance === 'on_time' && !(p.on_time_rate >= 95)) return false
    if (performance === 'rating' && !(p.rating >= 4.5)) return false
    if (performance === 'inactive' && p.status !== 'inactive') return false
    return !q || [p.organization_name, p.email, p.code, p.category].some((v) => v.toLowerCase().includes(q))
  })
  // Any filter change goes back to page 1
  const filterKey = [search, tab, category, performance].join('|')
  const paged = paginate(filtered, page.key === filterKey ? page.n : 1, PAGE_SIZE)
  const setPageN = (n) => setPage({ key: filterKey, n })

  function exportCsv() {
    csvDownload('providers.csv', [
      ['ID', 'Company', 'Email', 'Category', 'Active services', 'Routes', 'Buses', 'Employees', 'Jobs completed', 'Open bookings', 'Rating', 'Ratings', 'On-time %', 'Status'],
      ...filtered.map((p) => [p.code, p.organization_name, p.email, p.category, p.active_services, p.routes, p.buses, p.employees, p.jobs, p.open_bookings, p.rating ?? '', p.ratings, p.on_time_rate ?? '', p.status]),
    ])
  }

  async function handleProviderCreated() {
    try {
      const d = await getProvidersData()
      setData(d)
      setError('')

      // Reset filters so the new provider is visible
      setSearch('')
      setTab('all')
      setCategory('all')
      setPerformance('all')
      setPage({ key: '', n: 1 })
    } catch (err) {
      setError(`Provider created, but directory refresh failed: ${err.message}`)
    }
  }

  const tabs = [['all', 'All providers'], ['services', 'Home & city services'], ['transportation', 'Transportation']]
  const s = data?.summary

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Service providers</h1>
            <p className="text-sm text-slate-500 mt-1">Monitor the local partners delivering services across your city.</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> Add Provider
            </button>
            <button
              type="button"
              disabled={!filtered.length}
              onClick={exportCsv}
              className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" /> Export directory
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-slate-800">Provider directory</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">• {s ? s.total : '–'} providers</span>
            </div>
            {s && (
              <div className="flex items-center gap-6 text-xs text-slate-500">
                <div>Citywide rating <span className="font-semibold text-slate-800">{s.rating != null ? `${s.rating} / 5` : 'no ratings yet'}</span></div>
                <div className="w-px h-3 bg-slate-200" />
                <div>{s.on_time_rate != null ? <><span className="font-semibold text-emerald-600">{s.on_time_rate}%</span> on-time completion</> : 'No completed jobs yet'}</div>
              </div>
            )}
          </div>

          <div className="px-5 border-b border-slate-200/80 flex items-center gap-6 text-xs font-medium">
            {tabs.map(([v, label]) => (
              <button key={v} onClick={() => setTab(v)} className={`py-3 border-b-2 ${tab === v ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{label}</button>
            ))}
          </div>

          <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search company, email or ID..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium">
                <option value="all">All categories</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={performance} onChange={(e) => setPerformance(e.target.value)} aria-label="Performance" className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium">
                <option value="all">All performance</option>
                <option value="on_time">95%+ on time</option>
                <option value="rating">4.5+ rating</option>
                <option value="inactive">Inactive only</option>
              </select>
            </div>
          </div>

          {error && <p role="alert" className="m-4 bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
          {!data && !error && <p className="p-6 flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading providers...</p>}

          {data && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                  <tr>
                    <th className="py-3 px-5">Company</th>
                    <th className="py-3 px-5">Category</th>
                    <th className="py-3 px-5">Jobs</th>
                    <th className="py-3 px-5">Rating</th>
                    <th className="py-3 px-5">On time</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paged.items.map((p) => (
                    <tr key={p.provider_id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full font-bold flex items-center justify-center text-xs ${avatarColor(p.provider_id)}`}>{initials(p.organization_name)}</div>
                          <div>
                            <div className="font-semibold text-slate-900">{p.organization_name}</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">{p.email} · {p.code}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 font-medium">{p.category}</td>
                      <td className="py-3.5 px-5 text-slate-900 font-medium" title={p.is_transport ? `${p.completed} bookings + ${p.trips_done} bus trips completed` : `${p.completed} bookings completed, ${p.open_bookings} open`}>
                        {p.jobs.toLocaleString()}
                        {p.open_bookings > 0 && <span className="text-[10px] text-blue-600 font-semibold ml-1.5">+{p.open_bookings} open</span>}
                      </td>
                      <td className="py-3.5 px-5">
                        {p.rating != null
                          ? <div className="flex items-center gap-1 font-semibold text-slate-800"><Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {p.rating} <span className="text-[10px] text-slate-400 font-normal">({p.ratings})</span></div>
                          : <span className="text-slate-400">No ratings</span>}
                      </td>
                      <td className={`py-3.5 px-5 font-semibold ${p.on_time_rate == null ? 'text-slate-400 font-normal' : p.on_time_rate >= 90 ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {p.on_time_rate != null ? `${p.on_time_rate}%` : '—'}
                      </td>
                      <td className="py-3.5 px-5">
                        {p.status === 'active'
                          ? <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />Active</span>
                          : <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500"><span className="w-1.5 h-1.5 rounded-full bg-slate-400" />No active services</span>}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <Link to={`/messages/providers/${p.provider_id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600 mr-4" title="Message provider">
                          <MessageSquare className="w-3.5 h-3.5" />
                        </Link>
                        <Link to={`/providers/${p.provider_id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800">
                          View Profile <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {paged.items.length === 0 && (
                    <tr><td colSpan={7} className="p-10 text-center text-xs text-slate-400">
                      <Briefcase className="w-6 h-6 text-slate-300 mx-auto mb-2" />
                      {providers.length ? 'No providers match these filters.' : 'No providers are registered yet.'}
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {data && <Pager page={{ ...paged, total: filtered.length, onChange: setPageN }} label="providers" />}
        </div>
      </div>

      {addModalOpen && (
        <AddProviderModal
          onClose={() => setAddModalOpen(false)}
          onCreated={handleProviderCreated}
        />
      )}
    </AdminLayout>
  )
}