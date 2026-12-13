import React, { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import Pager from '../components/Pager'
import { Search, Download, Loader2, Calendar, X, MapPin, Star, MessageSquare } from 'lucide-react'
import { getBookingsData } from '../api/adminApi'
import { dateTime, shortDate, csvDownload, paginate, TZ, BOOKING_STATUS } from '../utils/format'

const code = (b) => `#BK-${String(b.booking_id).padStart(4, '0')}`
const PAGE_SIZE = 8

function inPeriod(iso, period) {
  if (period === 'all') return true
  const d = new Date(iso)
  const key = (x, opts) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, ...opts }).format(x)
  if (period === 'today') return key(d) === key(new Date())
  if (period === 'month') return key(d, { year: 'numeric', month: '2-digit' }) === key(new Date(), { year: 'numeric', month: '2-digit' })
  if (period === 'upcoming') return d.getTime() >= Date.now()
  return true
}

function Details({ booking: b, onClose }) {
  const st = BOOKING_STATUS[b.status] || BOOKING_STATUS.pending
  return (
    <div className="fixed inset-0 z-40 bg-slate-900/30 flex justify-end" onClick={onClose}>
      <aside role="dialog" aria-label={`Booking ${code(b)}`} className="w-full max-w-md h-full bg-white shadow-xl p-6 space-y-5 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-mono font-semibold text-blue-600">{code(b)}</p>
            <h2 className="text-lg font-bold text-slate-900">{b.service_name}</h2>
            <p className="text-xs text-slate-400">{b.category}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><X className="w-4 h-4" /></button>
        </div>
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${st.className}`}><span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />{st.label}</span>
        <dl className="grid grid-cols-2 gap-4 text-xs">
          <div><dt className="text-[11px] font-semibold text-slate-400">CITIZEN</dt><dd className="font-medium text-slate-800">{b.citizen_name}</dd><dd className="text-slate-400">{b.citizen_email}</dd></div>
          <div><dt className="text-[11px] font-semibold text-slate-400">PROVIDER</dt><dd className="font-medium text-slate-800">{b.provider_name}</dd></div>
          <div><dt className="text-[11px] font-semibold text-slate-400">SCHEDULED</dt><dd className="font-medium text-slate-800">{dateTime(b.start_time)}</dd><dd className="text-slate-400">until {dateTime(b.end_time)}</dd></div>
          <div><dt className="text-[11px] font-semibold text-slate-400">PRICE</dt><dd className="font-medium text-slate-800">{b.quoted_price != null ? `${Number(b.quoted_price).toLocaleString()} EGP / ${b.quoted_price_unit}` : '—'}</dd></div>
          <div className="col-span-2"><dt className="text-[11px] font-semibold text-slate-400">LOCATION</dt><dd className="font-medium text-slate-800 flex items-start gap-1"><MapPin className="w-3 h-3 mt-0.5 text-slate-400" /> {b.location || '—'}</dd></div>
          <div><dt className="text-[11px] font-semibold text-slate-400">BOOKED</dt><dd className="font-medium text-slate-800">{shortDate(b.created_at)}</dd></div>
          <div><dt className="text-[11px] font-semibold text-slate-400">RATING</dt><dd className="font-medium text-slate-800 flex items-center gap-1">{b.rating ? <><Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {b.rating} / 5</> : 'Not rated'}</dd></div>
          {b.notes && <div className="col-span-2"><dt className="text-[11px] font-semibold text-slate-400">CITIZEN NOTES</dt><dd className="text-slate-700 whitespace-pre-wrap">{b.notes}</dd></div>}
        </dl>
        <Link to={`/messages/providers/${b.provider_id}`} className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50">
          <MessageSquare className="w-3.5 h-3.5" /> Message {b.provider_name}
        </Link>
      </aside>
    </div>
  )
}

export default function ServiceRequests() {
  const [params] = useSearchParams()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [provider, setProvider] = useState(params.get('provider') || 'all')
  const [status, setStatus] = useState('all')
  const [period, setPeriod] = useState('all')
  const [page, setPage] = useState({ key: '', n: 1 })
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let alive = true
    const load = () => getBookingsData().then((d) => { if (alive) { setData(d); setError('') } }).catch((err) => { if (alive) setError(err.message) })
    load()
    const timer = setInterval(load, 30000)
    return () => { alive = false; clearInterval(timer) }
  }, [])

  const bookings = useMemo(() => data?.bookings || [], [data])
  const providers = useMemo(() => [...new Map(bookings.map((b) => [b.provider_id, b.provider_name])).entries()].sort((a, b) => a[1].localeCompare(b[1])), [bookings])

  const q = search.trim().toLowerCase()
  const filtered = bookings.filter((b) => (tab === 'all' || b.status === tab)
    && (status === 'all' || b.status === status)
    && (provider === 'all' || String(b.provider_id) === provider)
    && inPeriod(b.start_time, period)
    && (!q || [code(b), b.service_name, b.citizen_name, b.provider_name, b.location].some((v) => v?.toLowerCase().includes(q))))
  // Any filter change goes back to page 1
  const filterKey = [tab, search, provider, status, period].join('|')
  const paged = paginate(filtered, page.key === filterKey ? page.n : 1, PAGE_SIZE)
  const setPageN = (n) => setPage({ key: filterKey, n })

  function exportCsv() {
    csvDownload('bookings.csv', [
      ['Booking', 'Service', 'Category', 'Citizen', 'Citizen email', 'Provider', 'Scheduled start', 'Scheduled end', 'Status', 'Price', 'Unit', 'Rating', 'Location', 'Booked at'],
      ...filtered.map((b) => [code(b), b.service_name, b.category, b.citizen_name, b.citizen_email, b.provider_name, b.start_time, b.end_time, BOOKING_STATUS[b.status]?.label || b.status, b.quoted_price, b.quoted_price_unit, b.rating ?? '', b.location, b.created_at]),
    ])
  }

  const c = data?.counts
  const tabs = [['all', 'All bookings', c?.all], ['pending', 'Pending', c?.pending], ['confirmed', 'Scheduled', c?.confirmed], ['in_progress', 'In progress', c?.in_progress], ['completed', 'Completed', c?.completed], ['cancelled', 'Cancelled', c?.cancelled]]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Service requests</h1>
            <p className="text-sm text-slate-500 mt-1">Track bookings from the first request to a job well done.</p>
          </div>
          <button disabled={!filtered.length} onClick={exportCsv} className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm self-start disabled:opacity-50">
            <Download className="w-3.5 h-3.5 text-slate-500" /> Export bookings
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-800">All bookings</h2>
            {c && (
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span><span className="font-semibold text-slate-800">{c.active}</span> active requests</span>
                <span className="w-px h-3 bg-slate-200" />
                <span><span className="font-semibold text-blue-600">{c.today}</span> scheduled today</span>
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

          <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-col lg:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search booking, citizen or provider..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <div className="flex items-center gap-2 w-full lg:w-auto">
              <select value={provider} onChange={(e) => setProvider(e.target.value)} aria-label="Provider" className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium">
                <option value="all">All providers</option>
                {providers.map(([id, name]) => <option key={id} value={String(id)}>{name}</option>)}
              </select>
              <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium">
                <option value="all">All statuses</option>
                {Object.entries(BOOKING_STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
              </select>
              <select value={period} onChange={(e) => setPeriod(e.target.value)} aria-label="Period" className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium">
                <option value="all">Any date</option>
                <option value="today">Today</option>
                <option value="upcoming">Upcoming</option>
                <option value="month">This month</option>
              </select>
            </div>
          </div>

          {error && <p role="alert" className="m-4 bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
          {!data && !error && <p className="p-6 flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading bookings...</p>}

          {data && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                  <tr>
                    <th className="py-3 px-5">Booking / service</th>
                    <th className="py-3 px-5">Citizen</th>
                    <th className="py-3 px-5">Provider</th>
                    <th className="py-3 px-5">Scheduled date</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paged.items.map((b) => {
                    const st = BOOKING_STATUS[b.status] || BOOKING_STATUS.pending
                    return (
                      <tr key={b.booking_id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5"><div className="font-mono font-bold text-slate-900">{code(b)}</div><div className="text-[11px] text-slate-400">{b.service_name}</div></td>
                        <td className="py-3.5 px-5 font-medium text-slate-800">{b.citizen_name}</td>
                        <td className="py-3.5 px-5 text-slate-700">{b.provider_name}</td>
                        <td className="py-3.5 px-5 text-slate-700">{dateTime(b.start_time)}</td>
                        <td className="py-3.5 px-5"><span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${st.className}`}><span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />{st.label}</span></td>
                        <td className="py-3.5 px-5 text-right"><button onClick={() => setSelected(b)} className="text-xs font-semibold text-blue-600 hover:text-blue-800">View details</button></td>
                      </tr>
                    )
                  })}
                  {paged.items.length === 0 && (
                    <tr><td colSpan={6} className="p-10 text-center text-xs text-slate-400">
                      <Calendar className="w-6 h-6 text-slate-300 mx-auto mb-2" />
                      {bookings.length ? 'No bookings match these filters.' : 'No bookings yet. They appear here when citizens book a provider service.'}
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          {data && <Pager page={{ ...paged, total: filtered.length, onChange: setPageN }} label="bookings" />}
        </div>
      </div>
      {selected && <Details booking={selected} onClose={() => setSelected(null)} />}
    </AdminLayout>
  )
}
