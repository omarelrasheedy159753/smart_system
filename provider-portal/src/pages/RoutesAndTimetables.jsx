import React, { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import LiveBuses from '../components/LiveBuses'
import { getRoutes, getRoute, setRouteActive, daysLabel } from '../api/routesApi'
import { getTrips, delayTrip, cancelTrip, serviceDate, serviceTime } from '../api/roundsApi'
import { Plus, Search, Download, ArrowRight, Loader2, Route as RouteIcon, AlertCircle } from 'lucide-react'

const TRIP_TYPE = {
  passenger: ['Passenger', 'bg-blue-50 text-blue-600'],
  depot_out: ['Depot → stop', 'bg-slate-100 text-slate-500'],
  depot_in: ['Stop → depot', 'bg-slate-100 text-slate-500'],
}

const TRIP_STATE = {
  scheduled: ['Scheduled', 'bg-slate-100 text-slate-600'],
  on_route: ['On route', 'bg-emerald-50 text-emerald-600'],
  delayed: ['Delayed', 'bg-amber-50 text-amber-600'],
  completed: ['Completed', 'bg-slate-50 text-slate-400'],
  cancelled: ['Cancelled', 'bg-rose-50 text-rose-500'],
}

function addMinutes(iso, minutes) {
  return new Date(new Date(iso).getTime() + minutes * 60000).toISOString()
}

// Time at each of the shown stops for one trip
function stopTimes(trip, route, columns) {
  if ((trip.trip_type || 'passenger') !== 'passenger') return columns.map(() => '—')
  const offsets = route.stop_offsets_minutes || []
  const trip_min = route.trip_minutes || 0
  return columns.map((stopIndex) => {
    const offset = trip.direction === 'forward'
      ? offsets[stopIndex]
      : trip_min - (offsets[stopIndex] ?? 0)
    return offset == null ? '—' : serviceTime(addMinutes(trip.start_at, offset))
  })
}

function downloadTimetable(route, trips, date) {
  const header = ['Trip', 'Direction', ...route.stops.map((s) => s.name), 'Bus', 'Status']
  const all = route.stops.map((_, i) => i)
  const rows = trips.map((t, i) => [
    `Trip ${String(i + 1).padStart(2, '0')}`,
    t.direction === 'forward' ? 'Outbound' : 'Return',
    ...stopTimes(t, route, all),
    t.bus_code,
    TRIP_STATE[t.state][0],
  ])
  const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${route.route_name.replace(/[^\w-]+/g, '-')}-${date}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function RoutesAndTimetables() {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [routes, setRoutes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [detail, setDetail] = useState(null)
  const [detailError, setDetailError] = useState('')
  const [date, setDate] = useState(() => serviceDate())
  // Trips plus which route/day/reload they belong to
  const [tripData, setTripData] = useState({ key: '', trips: [] })
  const [actionError, setActionError] = useState('')
  const [busyTrip, setBusyTrip] = useState(null)
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [reloadKey, setReloadKey] = useState(0)
  const [selectedBus, setSelectedBus] = useState(null)
  const isToday = date === serviceDate()

  const selectedId = Number(searchParams.get('route')) || routes[0]?.route_id || null

  // Routes list
  useEffect(() => {
    let cancelled = false
    getRoutes()
      .then((data) => { if (!cancelled) setRoutes(data) })
      .catch((err) => { if (!cancelled) setLoadError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [reloadKey])

  // Selected route detail
  useEffect(() => {
    if (!selectedId) return undefined
    let cancelled = false
    getRoute(selectedId)
      .then((r) => { if (!cancelled) { setDetail(r); setDetailError('') } })
      .catch((err) => { if (!cancelled) setDetailError(err.message) })
    return () => { cancelled = true }
  }, [selectedId, reloadKey])

  // Timetable for the chosen day
  const tripsKey = `${selectedId}:${date}:${reloadKey}`
  useEffect(() => {
    if (!selectedId) return undefined
    let cancelled = false
    getTrips(selectedId, date)
      .then((data) => { if (!cancelled) setTripData({ key: tripsKey, trips: data.trips }) })
      .catch((err) => {
        if (!cancelled) {
          setTripData({ key: tripsKey, trips: [] })
          setActionError(err.message)
        }
      })
    return () => { cancelled = true }
  }, [selectedId, date, reloadKey, tripsKey])

  // Keep today's trips fresh so delays and cancellations move the buses
  useEffect(() => {
    if (!selectedId || !isToday) return undefined
    const id = setInterval(() => {
      getTrips(selectedId, date)
        .then((data) => setTripData((d) => (d.key === tripsKey ? { ...d, trips: data.trips } : d)))
        .catch(() => {})
    }, 60000)
    return () => clearInterval(id)
  }, [selectedId, date, isToday, tripsKey])

  const tripsLoading = tripData.key !== tripsKey
  const trips = tripData.trips

  function setTrips(update) {
    setTripData((d) => ({ ...d, trips: update(d.trips) }))
  }

  const query = search.trim().toLowerCase()
  const visibleRoutes = routes.filter((r) => !query
    || r.route_name.toLowerCase().includes(query)
    || [r.first_stop, r.last_stop].some((s) => s && s.toLowerCase().includes(query)))
  const activeCount = routes.filter((r) => r.is_active).length
  const route = detail && detail.route_id === selectedId ? detail : null

  function selectRoute(id) {
    setNotice('')
    setActionError('')
    setSelectedBus(null)
    setSearchParams({ route: String(id) })
  }

  async function runTripAction(trip, action) {
    setActionError('')
    let minutes = null
    if (action === 'delay') {
      const answer = window.prompt(`Delay ${trip.bus_code} (${serviceTime(trip.start_at)}) by how many minutes?`, '5')
      if (answer === null) return
      minutes = Number(answer)
      if (!Number.isInteger(minutes) || minutes < 1) {
        setActionError('Enter a whole number of minutes.')
        return
      }
    } else if (!window.confirm(`Cancel the ${serviceTime(trip.start_at)} trip with ${trip.bus_code}? Citizens will no longer see it.`)) {
      return
    }

    setBusyTrip(trip.round_id)
    try {
      const updated = action === 'delay' ? await delayTrip(trip.round_id, minutes) : await cancelTrip(trip.round_id)
      setTrips((list) => list.map((t) => (t.round_id === updated.round_id ? updated : t)))
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyTrip(null)
    }
  }

  async function toggleActive() {
    if (!route) return
    const next = !route.is_active
    if (!next && !window.confirm(`Take ${route.route_name} out of service? Its upcoming trips are cancelled and citizens will no longer see it.`)) return
    setActionError('')
    try {
      await setRouteActive(route.route_id, next)
      setNotice(next ? `${route.route_name} is back in service.` : `${route.route_name} is out of service.`)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setActionError(err.message)
    }
  }

  // Timetable columns: first, middle and last stop
  const columns = route
    ? [...new Set([0, Math.floor((route.stops.length - 1) / 2), route.stops.length - 1])]
    : []
  const activeTrips = trips.filter((t) => t.state !== 'cancelled')

  return (
    <ProviderLayout title="Routes" breadcrumb="Transportation">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Routes & timetables</h1>
            <p className="text-xs text-slate-500 mt-1">Connect stops, assign vehicles and maintain reliable schedules.</p>
          </div>
          <Link
            to="/transportation/routes/new"
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add route</span>
          </Link>
        </div>

        {notice && <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-700" role="status">{notice}</div>}
        {(loadError || actionError || detailError) && (
          <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-700" role="alert">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{loadError || actionError || detailError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Routes list */}
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-4 space-y-4 self-start">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">Routes</h2>
              <span className="text-xs font-semibold text-emerald-600">{activeCount} active</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search routes or stops"
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            {loading ? (
              <div className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading routes...</div>
            ) : routes.length === 0 ? (
              <div className="text-center py-6 space-y-2">
                <RouteIcon className="w-7 h-7 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">No routes yet.</p>
                <Link to="/transportation/routes/new" className="text-xs font-semibold text-blue-600 hover:underline">Add your first route</Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {visibleRoutes.map((r) => {
                  const isSelected = selectedId === r.route_id
                  const label = !r.is_active ? ['Inactive', 'bg-slate-100 text-slate-500']
                    : r.has_delay ? ['Delayed', 'bg-amber-50 text-amber-600']
                      : r.frequency_minutes && r.bus_ids.length ? ['Active', 'bg-emerald-50 text-emerald-600']
                        : ['No schedule', 'bg-slate-100 text-slate-500']
                  return (
                    <button
                      key={r.route_id}
                      type="button"
                      onClick={() => selectRoute(r.route_id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        isSelected ? 'border-blue-500 bg-blue-50/20 shadow-2xs' : 'border-slate-200/80 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">{r.route_name}</span>
                        <span className={`px-2 py-0.5 text-[10px] font-semibold rounded flex-shrink-0 ${label[1]}`}>{label[0]}</span>
                      </div>
                      <div className="text-[11px] font-medium text-slate-700 mt-1 truncate">{r.first_stop} → {r.last_stop}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {r.stop_count} stops · {r.bus_ids.length} bus{r.bus_ids.length === 1 ? '' : 'es'}
                        {r.frequency_minutes ? ` · Every ${r.frequency_minutes} min` : ''}
                      </div>
                    </button>
                  )
                })}
                {visibleRoutes.length === 0 && <p className="text-xs text-slate-500">No routes match your search.</p>}
              </div>
            )}
          </div>

          {/* Route detail */}
          <div className="lg:col-span-2 space-y-6">
            {!route ? (
              selectedId && !detailError && (
                <div className="bg-white rounded-xl border border-slate-200/90 p-5 flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading route...
                </div>
              )
            ) : (
              <>
                <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <h2 className="text-base font-bold text-slate-900">{route.route_name}</h2>
                    <div className="flex items-center gap-4">
                      <button type="button" onClick={toggleActive} className={`text-xs font-semibold ${route.is_active ? 'text-slate-400 hover:text-rose-600' : 'text-emerald-600 hover:text-emerald-700'}`}>
                        {route.is_active ? 'Take out of service' : 'Put back in service'}
                      </button>
                      <Link to={`/transportation/routes/${route.route_id}/edit`} className="text-xs text-blue-600 font-semibold hover:underline flex items-center space-x-1">
                        <span>Edit route</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Service hours</div>
                      <div className="font-semibold text-slate-900 mt-1">
                        {route.schedule ? `${route.schedule.service_start}–${route.schedule.service_end}` : 'Not set'}
                      </div>
                      {route.schedule && <div className="text-[11px] text-slate-500">{daysLabel(route.schedule.service_days)}</div>}
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Frequency</div>
                      <div className="font-semibold text-slate-900 mt-1">
                        {route.schedule ? `Every ${route.schedule.frequency_minutes} minutes` : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Trip time</div>
                      <div className="font-semibold text-slate-900 mt-1">{route.trip_minutes ? `${route.trip_minutes} min one way` : '—'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Assigned vehicles</div>
                      <div className="font-semibold text-slate-900 mt-1">
                        {route.buses.length ? route.buses.map((b) => b.code).join(', ') : 'None'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Depot</div>
                      <div className="font-semibold text-slate-900 mt-1">{route.depot_name || '—'}</div>
                      <div className="text-[11px] text-slate-500">
                        {route.depot_id ? `Rest ${route.rest_minutes || 4} min` : 'No depot rest'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Buses needed</div>
                      <div className="font-semibold text-slate-900 mt-1">{route.required_buses ?? '—'}</div>
                      <div className="text-[11px] text-slate-500">
                        {route.depot_out_minutes ? `${route.depot_out_minutes} min out · ${route.depot_in_minutes} min back` : 'Depot drives not set'}
                      </div>
                    </div>
                  </div>

                  {!route.schedule && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
                      No buses run on this route yet. <Link to={`/transportation/routes/${route.route_id}/edit`} className="font-semibold underline">Set a schedule</Link> so citizens can see buses on it.
                    </div>
                  )}

                  <div>
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">Stops along this route</div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {route.stops.map((stop, i) => (
                        <React.Fragment key={stop.stop_id}>
                          <div className="flex items-center space-x-1 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-md text-slate-700 font-medium text-[11px]">
                            <span className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-green-600' : i === route.stops.length - 1 ? 'bg-red-600' : 'bg-blue-500'}`}></span>
                            <span>{stop.name}</span>
                          </div>
                          {i < route.stops.length - 1 && <span className="text-slate-300">›</span>}
                        </React.Fragment>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs mt-2 opacity-80">
                      <span className="text-[10px] uppercase font-bold text-amber-500 tracking-wider">Line B</span>
                      {[...route.stops].reverse().map((stop, i, list) => (
                        <React.Fragment key={`back-${stop.stop_id}`}>
                          <div className="flex items-center space-x-1 bg-amber-50/60 border border-amber-200/70 px-2.5 py-1 rounded-md text-slate-700 font-medium text-[11px]">
                            <span className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-green-600' : i === list.length - 1 ? 'bg-red-600' : 'bg-amber-500'}`}></span>
                            <span>{stop.name}</span>
                          </div>
                          {i < list.length - 1 && <span className="text-slate-300">›</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Live buses */}
                <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">Buses on the map</h3>
                    <span className="text-[11px] text-slate-400">
                      {isToday ? 'Today' : date} · positions follow the timetable · click a bus to follow it
                    </span>
                  </div>
                  {tripsLoading ? (
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading buses...</div>
                  ) : (
                    <LiveBuses
                      route={route}
                      trips={trips}
                      date={date}
                      isToday={isToday}
                      onGoLive={() => setDate(serviceDate())}
                      selectedBus={selectedBus}
                      onSelectBus={setSelectedBus}
                    />
                  )}
                </div>

                {/* Timetable */}
                <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <h3 className="text-sm font-bold text-slate-900">Timetable</h3>
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => e.target.value && setDate(e.target.value)}
                        className="px-2 py-1 border border-slate-200 rounded-md text-xs text-slate-700"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={!trips.length}
                      onClick={() => downloadTimetable(route, trips, date)}
                      className="text-xs text-blue-600 font-semibold hover:underline disabled:opacity-40 flex items-center space-x-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download timetable</span>
                    </button>
                  </div>

                  {tripsLoading ? (
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading trips...</div>
                  ) : trips.length === 0 ? (
                    <p className="text-xs text-slate-500">No trips on this day.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold">
                            <th className="py-2.5 px-3">Trip</th>
                            <th className="py-2.5 px-3">Direction</th>
                            <th className="py-2.5 px-3">Trip type</th>
                            {columns.map((c) => <th key={c} className="py-2.5 px-3">{route.stops[c].name}</th>)}
                            <th className="py-2.5 px-3">Vehicle</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {trips.map((t, i) => {
                            const [label, style] = TRIP_STATE[t.state]
                            const canChange = t.state !== 'completed' && t.state !== 'cancelled'
                            return (
                              <tr
                                key={t.round_id}
                                onClick={() => t.state !== 'cancelled' && setSelectedBus(t.bus_code)}
                                className={`${t.state === 'cancelled' ? 'opacity-50' : 'cursor-pointer hover:bg-slate-50'} ${selectedBus === t.bus_code && t.state !== 'cancelled' ? 'bg-blue-50/40' : ''}`}
                              >
                                <td className="py-2.5 px-3 font-semibold text-slate-900">Trip {String(i + 1).padStart(2, '0')}</td>
                                <td className="py-2.5 px-3 text-slate-500">{t.direction === 'forward' ? 'Outbound' : 'Return'}</td>
                                <td className="py-2.5 px-3">
                                  {(() => {
                                    const [label, style] = TRIP_TYPE[t.trip_type || 'passenger'] || TRIP_TYPE.passenger
                                    return <span className={`px-2 py-0.5 text-[10px] font-semibold rounded ${style}`}>{label}</span>
                                  })()}
                                </td>
                                {stopTimes(t, route, columns).map((time, k) => <td key={k} className="py-2.5 px-3">{time}</td>)}
                                <td className="py-2.5 px-3 font-medium text-blue-600">{t.bus_code}</td>
                                <td className="py-2.5 px-3"><span className={`px-2 py-0.5 text-[10px] font-semibold rounded ${style}`}>{label}</span></td>
                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  {canChange && (
                                    <>
                                      <button type="button" disabled={busyTrip === t.round_id} onClick={() => runTripAction(t, 'delay')} className="text-amber-600 hover:text-amber-700 font-semibold mr-3 disabled:opacity-40">Delay</button>
                                      <button type="button" disabled={busyTrip === t.round_id} onClick={() => runTripAction(t, 'cancel')} className="text-slate-400 hover:text-rose-600 font-semibold disabled:opacity-40">Cancel</button>
                                    </>
                                  )}
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {route.schedule && (
                    <div className="pt-2 text-[11px] text-slate-400">
                      {activeTrips.length} trip{activeTrips.length === 1 ? '' : 's'} · A bus every {route.schedule.frequency_minutes} minutes from {route.schedule.service_start} to {route.schedule.service_end} · Outbound = {route.stops[0].name} → {route.stops.at(-1).name}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}
