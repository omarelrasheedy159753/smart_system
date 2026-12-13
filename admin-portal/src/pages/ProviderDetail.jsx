import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { ArrowLeft, Mail, Star, CheckCircle2, Clock, Loader2, MessageSquare, Bus, Users, Circle } from 'lucide-react'
import { getProviderData } from '../api/adminApi'
import { initials, avatarColor, dateTime, BOOKING_STATUS } from '../utils/format'

export default function ProviderDetail() {
  const { id } = useParams()
  // Results are tagged with the provider id so a previous provider never flashes on screen
  const [result, setResult] = useState({ id: null, data: null, error: '' })

  useEffect(() => {
    let alive = true
    getProviderData(id)
      .then((d) => { if (alive) setResult({ id, data: d, error: '' }) })
      .catch((err) => { if (alive) setResult({ id, data: null, error: err.message }) })
    return () => { alive = false }
  }, [id])
  const data = result.id === id ? result.data : null
  const error = result.id === id ? result.error : ''

  if (!data) {
    return (
      <AdminLayout>
        <Link to="/providers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 mb-4"><ArrowLeft className="w-3.5 h-3.5" /> Back to providers</Link>
        {error ? <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>
          : <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading provider...</p>}
      </AdminLayout>
    )
  }

  const { provider: p, services, bookings, routes } = data
  const stats = [
    { label: 'Completed jobs', value: p.jobs.toLocaleString(), note: p.is_transport ? `${p.completed} bookings · ${p.trips_done} bus trips` : `${p.completed_this_month} this month`, icon: CheckCircle2, color: 'text-blue-600' },
    { label: 'Average rating', value: p.rating != null ? `${p.rating} / 5` : '—', note: p.ratings ? `Based on ${p.ratings} review${p.ratings === 1 ? '' : 's'}` : 'No reviews yet', icon: Star, color: 'text-amber-500' },
    { label: 'On-time completion', value: p.on_time_rate != null ? `${p.on_time_rate}%` : '—', note: p.completed ? `${p.on_time} of ${p.completed} bookings` : 'No completed bookings yet', icon: Clock, color: 'text-emerald-600' },
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{p.organization_name}</h1>
            <p className="text-xs text-slate-500 mt-0.5">Providers / Company profile · {p.code}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link to="/providers" className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5"><ArrowLeft className="w-3.5 h-3.5" /> Back to providers</Link>
            <Link to={`/messages/providers/${p.provider_id}`} className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5" /> Message provider</Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm text-center">
              <div className={`w-20 h-20 mx-auto rounded-full font-bold text-2xl flex items-center justify-center ${avatarColor(p.provider_id)}`}>{initials(p.organization_name)}</div>
              <h2 className="text-lg font-bold text-slate-900 mt-3.5">{p.organization_name}</h2>
              <span className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${p.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {p.status === 'active' ? 'Active provider' : 'No active services'}
              </span>
              <p className="text-xs text-slate-500 mt-2">{p.category}</p>
              <div className="text-left border-t border-slate-100 mt-5 pt-4 space-y-3 text-xs">
                <div><span className="text-[11px] font-semibold text-slate-400 block">EMAIL ADDRESS</span><span className="font-medium text-slate-800 flex items-center gap-1.5"><Mail className="w-3 h-3 text-slate-400" /> {p.email}</span></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-[11px] font-semibold text-slate-400 block">EMPLOYEES</span><span className="font-medium text-slate-800 flex items-center gap-1.5"><Users className="w-3 h-3 text-slate-400" /> {p.employees}</span></div>
                  <div><span className="text-[11px] font-semibold text-slate-400 block">OPEN BOOKINGS</span><span className="font-medium text-slate-800">{p.open_bookings}</span></div>
                  {p.is_transport && <>
                    <div><span className="text-[11px] font-semibold text-slate-400 block">BUS ROUTES</span><span className="font-medium text-slate-800">{p.routes}</span></div>
                    <div><span className="text-[11px] font-semibold text-slate-400 block">BUSES</span><span className="font-medium text-slate-800 flex items-center gap-1.5"><Bus className="w-3 h-3 text-slate-400" /> {p.buses}</span></div>
                  </>}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">Offered services ({services.length})</h3>
              {services.length === 0 ? <p className="text-xs text-slate-400">No services listed.</p> : (
                <div className="space-y-2.5">
                  {services.map((s) => (
                    <div key={s.service_id} className="flex items-start gap-2 text-xs">
                      {s.status === 'active' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" /> : <Circle className="w-4 h-4 text-slate-300 flex-shrink-0" />}
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800">{s.service_name} <span className="text-slate-400 font-normal">· {Number(s.price).toLocaleString()} EGP / {s.price_unit}</span></p>
                        <p className="text-[11px] text-slate-400">{[s.category, s.service_area, s.available_days, s.operating_hours].filter(Boolean).join(' · ')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {stats.map(({ label, value, note, icon: Icon, color }) => (
                <div key={label} className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
                  <div className="flex items-center justify-between"><span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{label}</span><Icon className={`w-4 h-4 ${color}`} /></div>
                  <div className="text-2xl font-bold text-slate-900 mt-1.5">{value}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{note}</div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Recent bookings</h3>
                <Link to={`/requests?provider=${p.provider_id}`} className="text-xs font-semibold text-blue-600 hover:underline">View all bookings</Link>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr><th className="py-2.5 px-4">Booking</th><th className="py-2.5 px-4">Citizen / service</th><th className="py-2.5 px-4">Date</th><th className="py-2.5 px-4">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => {
                    const st = BOOKING_STATUS[b.status] || BOOKING_STATUS.pending
                    return (
                      <tr key={b.booking_id}>
                        <td className="py-3 px-4 font-mono font-semibold text-blue-600">#BK-{String(b.booking_id).padStart(4, '0')}</td>
                        <td className="py-3 px-4"><div className="font-medium text-slate-800">{b.citizen_name}</div><div className="text-[11px] text-slate-400">{b.service_name}</div></td>
                        <td className="py-3 px-4 text-slate-700">{dateTime(b.start_time)}</td>
                        <td className="py-3 px-4"><span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${st.className}`}><span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />{st.label}</span></td>
                      </tr>
                    )
                  })}
                  {bookings.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-slate-400">No bookings yet.</td></tr>}
                </tbody>
              </table>
            </div>

            {routes.length > 0 && (
              <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-800">Bus routes</h3>
                  <Link to="/transportation" className="text-xs font-semibold text-blue-600 hover:underline">Open transportation</Link>
                </div>
                <div className="divide-y divide-slate-100 text-xs">
                  {routes.map((r) => (
                    <div key={r.route_id} className="py-2.5 flex items-center justify-between">
                      <span className="font-semibold text-slate-800">{r.route_name} <span className="font-normal text-slate-400">· {r.stops} stops · {r.buses} buses</span></span>
                      <span className="text-slate-500">{r.frequency_minutes ? `Every ${r.frequency_minutes} min · ${r.service_start?.slice(0, 5)}–${r.service_end?.slice(0, 5)}` : 'No schedule'} · {r.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
