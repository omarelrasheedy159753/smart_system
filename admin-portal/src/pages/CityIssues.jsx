import React, { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Tooltip, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import AdminLayout from '../layouts/AdminLayout'
import { MapPin, Search, Download, Navigation, Loader2, X, Paperclip, CheckCircle2 } from 'lucide-react'
import { getIssuesData } from '../api/adminApi'
import { relativeDay, csvDownload, shortDate } from '../utils/format'

const PRIORITY = {
  urgent: { label: 'Urgent', badge: 'bg-red-100 text-red-800 border-red-300', color: '#B91C1C' },
  high: { label: 'High', badge: 'bg-rose-50 text-rose-700 border-rose-200', color: '#E11D48' },
  medium: { label: 'Medium', badge: 'bg-amber-50 text-amber-700 border-amber-200', color: '#D97706' },
  low: { label: 'Low', badge: 'bg-slate-100 text-slate-600 border-slate-200', color: '#64748B' },
  none: { label: 'Not triaged', badge: 'bg-blue-50 text-blue-700 border-blue-200', color: '#2563EB' },
}
const STATUS = {
  open: { label: 'Open', className: 'text-blue-700' },
  in_progress: { label: 'In progress', className: 'text-indigo-700' },
  resolved: { label: 'Resolved', className: 'text-emerald-700' },
  closed: { label: 'Closed', className: 'text-slate-500' },
}
const code = (i) => `#ISS-${String(i.issue_id).padStart(4, '0')}`
const prio = (i) => PRIORITY[i.priority] || PRIORITY.none
const hasPoint = (i) => Number.isFinite(i.latitude) && Number.isFinite(i.longitude)
const assignee = (i) => [i.provider_name, i.employee_name].filter(Boolean).join(' · ') || 'Unassigned'

// Fit all pins once, then fly to the selected one
function MapFocus({ points, selected }) {
  const map = useMap()
  const fitted = useRef(false)
  useEffect(() => {
    if (fitted.current || !points.length) return
    fitted.current = true
    if (points.length === 1) map.setView(points[0], 14, { animate: false })
    else map.fitBounds(points, { padding: [30, 30], maxZoom: 15, animate: false })
  }, [points, map])
  useEffect(() => {
    if (selected && hasPoint(selected)) map.setView([selected.latitude, selected.longitude], Math.max(map.getZoom(), 15), { animate: false })
  }, [selected, map])
  // Stop any running fly/zoom animation before the map is removed (leaving the page mid-animation
  // otherwise crashes Leaflet with "Cannot read properties of undefined (reading '_leaflet_pos')")
  useEffect(() => () => { try { map.stop() } catch { /* map already torn down */ } }, [map])
  return null
}

function IssueDrawer({ issue: i, onClose }) {
  return (
    <div className="fixed inset-0 z-[1200] bg-slate-900/30 flex justify-end" onClick={onClose}>
      <aside role="dialog" aria-label={`Issue ${code(i)}`} className="w-full max-w-md h-full bg-white shadow-xl p-6 space-y-5 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-mono font-semibold text-blue-600">{code(i)}</p>
            <h2 className="text-lg font-bold text-slate-900">{i.title}</h2>
            <p className="text-xs text-slate-400">{i.category} · {i.issue_type === 'home' ? 'Home issue' : 'Public / city issue'}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex gap-2">
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${prio(i).badge}`}>{prio(i).label}</span>
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-50 ${STATUS[i.status]?.className}`}>{STATUS[i.status]?.label || i.status}</span>
        </div>
        <p className="text-sm text-slate-700 whitespace-pre-wrap">{i.description}</p>
        <dl className="grid grid-cols-2 gap-4 text-xs">
          <div className="col-span-2"><dt className="text-[11px] font-semibold text-slate-400">LOCATION</dt><dd className="font-medium text-slate-800">{i.location || '—'}</dd>
            {hasPoint(i) && <dd><a className="text-blue-600 hover:underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${i.latitude}&mlon=${i.longitude}#map=17/${i.latitude}/${i.longitude}`}>Open in OpenStreetMap</a></dd>}</div>
          <div><dt className="text-[11px] font-semibold text-slate-400">REPORTED BY</dt><dd className="font-medium text-slate-800">{i.citizen_name}</dd></div>
          <div><dt className="text-[11px] font-semibold text-slate-400">REPORTED</dt><dd className="font-medium text-slate-800">{relativeDay(i.created_at)}</dd></div>
          <div><dt className="text-[11px] font-semibold text-slate-400">ASSIGNED TO</dt><dd className="font-medium text-slate-800">{assignee(i)}</dd></div>
          <div><dt className="text-[11px] font-semibold text-slate-400">ATTACHMENTS</dt><dd className="font-medium text-slate-800">{i.attachments}</dd></div>
          {i.resolved_at && <div className="col-span-2"><dt className="text-[11px] font-semibold text-slate-400">RESOLVED</dt><dd className="font-medium text-slate-800">{shortDate(i.resolved_at)}</dd>{i.resolution_notes && <dd className="text-slate-600 mt-1">{i.resolution_notes}</dd>}</div>}
        </dl>
      </aside>
    </div>
  )
}

export default function CityIssues() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('all')
  const [status, setStatus] = useState('unresolved')
  const [selectedId, setSelectedId] = useState(null)
  const [drawer, setDrawer] = useState(null)

  useEffect(() => {
    let alive = true
    const load = () => getIssuesData().then((d) => { if (alive) { setData(d); setError('') } }).catch((err) => { if (alive) setError(err.message) })
    load()
    const timer = setInterval(load, 30000)
    return () => { alive = false; clearInterval(timer) }
  }, [])

  const issues = useMemo(() => data?.issues || [], [data])
  const q = search.trim().toLowerCase()
  const visible = issues.filter((i) => (priority === 'all' || (i.priority || 'none') === priority)
    && (status === 'all' || (status === 'unresolved' ? ['open', 'in_progress'].includes(i.status) : i.status === status))
    && (!q || [code(i), i.title, i.location, i.category, i.citizen_name].some((v) => v?.toLowerCase().includes(q))))
  const numbered = visible.map((i, n) => ({ ...i, pin: n + 1 }))
  const points = useMemo(() => issues.filter(hasPoint).map((i) => [i.latitude, i.longitude]), [issues])
  const selected = numbered.find((i) => i.issue_id === selectedId) || null

  function exportCsv() {
    csvDownload('city-issues.csv', [
      ['ID', 'Title', 'Category', 'Type', 'Status', 'Priority', 'Location', 'Latitude', 'Longitude', 'Reported by', 'Reported at', 'Assigned to', 'Resolved at'],
      ...visible.map((i) => [code(i), i.title, i.category, i.issue_type, i.status, prio(i).label, i.location, i.latitude, i.longitude, i.citizen_name, i.created_at, assignee(i), i.resolved_at]),
    ])
  }

  const c = data?.counts
  const cards = c ? [
    { label: 'Unresolved', value: c.unresolved, note: `${c.high_priority} high priority`, tone: 'border-rose-200 text-rose-700', num: 'text-rose-700' },
    { label: 'In progress', value: c.in_progress, note: `${c.assigned} assigned to a crew`, tone: 'border-slate-200/80 text-slate-500', num: 'text-blue-700' },
    { label: 'Open', value: c.open, note: `${c.unassigned} not assigned yet`, tone: 'border-slate-200/80 text-slate-500', num: 'text-amber-600' },
    { label: 'Resolved this week', value: c.resolved_week, note: c.avg_turnaround_hours != null ? `Avg turnaround ${c.avg_turnaround_hours} hrs` : 'No resolutions this week', tone: 'border-slate-200/80 text-slate-500', num: 'text-emerald-600' },
  ] : []

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">City issues</h1>
            <p className="text-sm text-slate-500 mt-1">Review and track the incidents citizens report across the city.</p>
          </div>
          <button disabled={!visible.length} onClick={exportCsv} className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm self-start disabled:opacity-50">
            <Download className="w-3.5 h-3.5 text-slate-500" /> Export issues
          </button>
        </div>

        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        {!data && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading issues...</p>}

        {data && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {cards.map((k) => (
                <div key={k.label} className={`bg-white rounded-xl border p-4 shadow-xs ${k.tone}`}>
                  <span className="text-xs font-semibold uppercase tracking-wider">{k.label}</span>
                  <div className={`text-2xl font-bold mt-1 ${k.num}`}>{k.value}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{k.note}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
              <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter issues by title, ID, place or citizen..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                  </div>
                  <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium">
                    <option value="unresolved">Unresolved</option>
                    <option value="open">Open</option>
                    <option value="in_progress">In progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                    <option value="all">All statuses</option>
                  </select>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority" className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium">
                    <option value="all">All priorities</option>
                    {Object.entries(PRIORITY).map(([v, p]) => <option key={v} value={v}>{p.label}</option>)}
                  </select>
                </div>
                <div className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
                  {numbered.map((i) => (
                    <div key={i.issue_id} onClick={() => setSelectedId(i.issue_id)}
                      className={`p-4 cursor-pointer ${selectedId === i.issue_id ? 'bg-blue-50/60' : 'hover:bg-slate-50/70'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: prio(i).color }}>{i.pin}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900"><span className="font-mono text-[11px] text-slate-400 mr-1.5">{code(i)}</span>{i.title}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1 flex-wrap">
                              <MapPin className="w-3 h-3" /> {i.location || 'No address'} <span>•</span> By {i.citizen_name}
                              {i.attachments > 0 && <span className="flex items-center gap-0.5 ml-1"><Paperclip className="w-3 h-3" />{i.attachments}</span>}
                            </p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${prio(i).badge}`}>{prio(i).label}</span>
                          <p className="text-[10px] text-slate-400 mt-1.5">{relativeDay(i.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-[11px]">
                        <span className="text-slate-500">Assigned: <span className="font-medium text-slate-800">{assignee(i)}</span> · <span className={`font-semibold ${STATUS[i.status]?.className}`}>{STATUS[i.status]?.label || i.status}</span></span>
                        <button onClick={(e) => { e.stopPropagation(); setDrawer(i) }} className="font-semibold text-blue-600 hover:underline">View details</button>
                      </div>
                    </div>
                  ))}
                  {numbered.length === 0 && (
                    <div className="p-10 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                      <CheckCircle2 className="w-6 h-6 text-slate-300" />
                      {issues.length ? 'No issues match these filters.' : 'No issues have been reported yet.'}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2"><Navigation className="w-4 h-4 text-blue-600" /> Incident map</h2>
                  <span className="text-[10px] text-slate-400">{numbered.filter(hasPoint).length} of {numbered.length} shown issues have a map location</span>
                </div>
                <div className="h-[560px] rounded-lg overflow-hidden border border-slate-200 relative z-0">
                  <MapContainer center={[30.03, 31.4]} zoom={10} zoomAnimation={false} style={{ height: '100%', width: '100%' }}>
                    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <MapFocus points={points} selected={selected} />
                    {numbered.filter(hasPoint).map((i) => (
                      <CircleMarker key={i.issue_id} center={[i.latitude, i.longitude]} radius={selectedId === i.issue_id ? 13 : 10}
                        pathOptions={{ color: '#fff', weight: 2, fillColor: prio(i).color, fillOpacity: 0.95 }}
                        eventHandlers={{ click: () => setSelectedId(i.issue_id) }}>
                        <Tooltip direction="top" offset={[0, -8]} permanent={selectedId === i.issue_id}>
                          <span className="font-semibold">{i.pin}. {i.title}</span>
                        </Tooltip>
                      </CircleMarker>
                    ))}
                  </MapContainer>
                </div>
                <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
                  {Object.values(PRIORITY).map((p) => (
                    <span key={p.label} className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} /> {p.label}</span>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      {drawer && <IssueDrawer issue={drawer} onClose={() => setDrawer(null)} />}
    </AdminLayout>
  )
}
