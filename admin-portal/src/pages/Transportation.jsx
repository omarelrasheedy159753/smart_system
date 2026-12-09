import React, { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Polyline, CircleMarker, Tooltip, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import AdminLayout from '../layouts/AdminLayout'
import { Bus, Clock, AlertTriangle, Route as RouteIcon, Radio, Download, Loader2, Building2 } from 'lucide-react'
import { getTransportData, getTransitRoutes, getLiveTrips } from '../api/adminApi'
import { buildTrack, buildDepot, getTripState, getWaitingBuses, getStationBuses, routeColor, formatEta } from '../utils/busSimulation'
import BusMarker, { ParkedBusMarker, StationMarker } from '../components/BusMarker'
import { clock, csvDownload } from '../utils/format'

const LIVE_REFRESH_MS = 30000

function FitRoutes({ tracks }) {
  const map = useMap()
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    const pts = tracks.flatMap((t) => [...t.path.map((p) => [p.lat, p.lng]), ...(t.depot ? [[t.depot.lat, t.depot.lng]] : [])])
    if (pts.length) { map.fitBounds(pts, { padding: [30, 30], maxZoom: 15, animate: false }); done.current = true }
  }, [tracks, map])
  // Stop any running zoom animation before the map is removed (avoids Leaflet's '_leaflet_pos' crash)
  useEffect(() => () => { map.stop() }, [map])
  return null
}

export default function Transportation() {
  const [stats, setStats] = useState(null)
  const [routes, setRoutes] = useState([])
  const [live, setLive] = useState({ trips: [], offset: 0 })
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const [selectedRoute, setSelectedRoute] = useState(null)
  const [selectedBus, setSelectedBus] = useState(null)

  useEffect(() => {
    let alive = true
    const loadStats = () => getTransportData().then((d) => { if (alive) { setStats(d); setError('') } }).catch((err) => { if (alive) setError(err.message) })
    const loadLive = () => getLiveTrips().then((d) => { if (alive) setLive({ trips: d.trips, offset: Date.parse(d.server_time) - Date.now() }) }).catch(() => {})
    loadStats(); loadLive()
    getTransitRoutes().then((r) => { if (alive) setRoutes(r) }).catch((err) => { if (alive) setError(err.message) })
    const t1 = setInterval(loadStats, LIVE_REFRESH_MS)
    const t2 = setInterval(loadLive, LIVE_REFRESH_MS)
    const t3 = setInterval(() => setNow(Date.now()), 1000)
    return () => { alive = false; clearInterval(t1); clearInterval(t2); clearInterval(t3) }
  }, [])

  const nowMs = now + live.offset
  const tracks = useMemo(() => routes.map((r, i) => {
    const track = buildTrack(r)
    return track && { ...track, color: routeColor(i), depot: buildDepot(r, track) }
  }).filter(Boolean), [routes])
  const trackById = useMemo(() => new Map(tracks.map((t) => [t.routeId, t])), [tracks])

  // Buses on the road right now, positioned from their scheduled trip
  const buses = live.trips.map((trip) => {
    const track = trackById.get(trip.route_id)
    if (!track) return null
    const passenger = (trip.trip_type || 'passenger') === 'passenger'
    const leg = passenger ? track : trip.trip_type === 'depot_out' ? track.depot?.outTrack : track.depot?.inTrack
    if (!leg) return null
    const state = getTripState(leg, passenger ? trip : { ...trip, direction: 'forward' }, nowMs)
    return state && { trip, track, state, passenger, leg }
  }).filter(Boolean)
  const inService = buses.filter((b) => b.passenger)
  const depotDrives = buses.filter((b) => !b.passenger)

  // Buses between trips: resting at the station or waiting at an end stop
  const waiting = getWaitingBuses(trackById, live.trips, nowMs)
  const waitingAtStops = waiting.filter((w) => !w.atDepot)
  // Every bus at a station right now (resting before its next loop, or parked), one icon each
  const stationBuses = getStationBuses(trackById, routes, live.trips, nowMs)
  const restingAtDepot = stationBuses

  const stations = []
  for (const t of tracks) {
    if (!t.depot || stations.some((st) => st.depotId === t.depot.depotId)) continue
    stations.push({ ...t.depot, color: t.color, resting: stationBuses.filter((b) => b.depot.depotId === t.depot.depotId).length })
  }

  const inMin = (ms) => Math.max(1, Math.round((ms - nowMs) / 60000))
  // Resting = goes out again within the hour; otherwise parked for now
  const isResting = (b) => b.departsAtMs != null && b.departsAtMs - nowMs <= 60 * 60000
  const stationText = (b) => b.departsAtMs == null
    ? `Parked at ${b.depot.name} · no trip in the next few hours`
    : `${isResting(b) ? 'Resting' : 'Parked'} at ${b.depot.name} · leaves ${clock(new Date(b.departsAtMs).toISOString())} (in ${inMin(b.departsAtMs)} min)`
  const fleetRows = [
    ...inService.map(({ trip, track, state }) => ({
      code: trip.bus_code, color: track.color, routeId: track.routeId,
      text: `${track.routeName} · ${state.atStop ? `at ${state.atStop.name}, leaves in ${Math.max(1, Math.round(state.departsInSeconds))} s` : `→ ${state.nextStop?.name || state.to?.name}${state.nextStopEtaSeconds != null ? ` in ${formatEta(state.nextStopEtaSeconds)}` : ''}`}`,
      badge: trip.delayed ? ['Delayed', 'bg-amber-50 text-amber-700'] : ['Driving', 'bg-emerald-50 text-emerald-700'],
    })),
    ...depotDrives.map(({ trip, track }) => ({
      code: trip.bus_code, color: '#94A3B8', routeId: track.routeId,
      text: trip.trip_type === 'depot_out' ? `${track.depot?.name || 'Depot'} → ${track.stops[0]?.name} · starts service ${clock(trip.end_at)}` : `${track.routeName} · back to ${track.depot?.name || 'the depot'} by ${clock(trip.end_at)}`,
      badge: ['Depot drive', 'bg-slate-100 text-slate-600'],
    })),
    ...waitingAtStops.map((w) => ({
      code: w.trip.bus_code, color: w.track.color, dim: true, routeId: w.track.routeId,
      text: `Waiting at ${w.stop.name} · leaves ${clock(new Date(w.departsAtMs).toISOString())} (in ${inMin(w.departsAtMs)} min)`,
      badge: ['At stop', 'bg-violet-50 text-violet-700'],
    })),
    ...stationBuses.map((b) => ({
      code: b.busCode, color: b.track.color, dim: true, routeId: b.track.routeId,
      text: stationText(b),
      badge: isResting(b) ? ['Resting', 'bg-blue-50 text-blue-700'] : ['Parked', 'bg-slate-100 text-slate-600'],
    })),
  ].filter((b) => !selectedRoute || b.routeId === selectedRoute)

  const s = stats
  const delayedRoutes = (s?.routes || []).filter((r) => r.delayed_today > 0)
  const cards = s ? [
    { label: 'Buses on the road', value: `${buses.length || s.fleet.on_road} / ${s.fleet.total}`, note: `${s.fleet.assigned} assigned to routes${s.fleet.maintenance ? ` · ${s.fleet.maintenance} in maintenance` : ''}`, icon: Bus, color: 'text-blue-600' },
    { label: 'Trips today', value: `${s.trips.done} / ${s.trips.today}`, note: s.trips.today ? `${Math.round((s.trips.done / s.trips.today) * 100)}% of today's passenger trips completed` : 'No trips scheduled today', icon: Clock, color: 'text-emerald-600' },
    { label: 'Delayed trips today', value: s.trips.delayed, note: s.trips.delayed ? `${s.trips.delayed_routes} route(s) affected` : 'All trips running to schedule', icon: AlertTriangle, color: s.trips.delayed ? 'text-amber-600' : 'text-slate-400' },
    { label: 'Active routes', value: s.routes.filter((r) => r.is_active).length, note: `${s.routes.length} routes · ${new Set(s.routes.map((r) => r.provider_id)).size} operator(s)`, icon: RouteIcon, color: 'text-violet-600' },
  ] : []

  function exportCsv() {
    csvDownload('transit-routes.csv', [
      ['Route', 'Operator', 'Active', 'Stops', 'Buses', 'Every (min)', 'Service start', 'Service end', 'Trips today', 'Trips completed', 'Delayed today', 'Next departure'],
      ...(s?.routes || []).map((r) => [r.route_name, r.provider_name, r.is_active ? 'yes' : 'no', r.stops, r.buses, r.frequency_minutes, r.service_start, r.service_end, r.trips_today, r.trips_done, r.delayed_today, r.next_departure]),
    ])
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Transportation</h1>
            <p className="text-sm text-slate-500 mt-1">Monitor the city transit network, today's trips and the providers operating each route.</p>
          </div>
          <button disabled={!s?.routes.length} onClick={exportCsv} className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-sm self-start disabled:opacity-50">
            <Download className="w-3.5 h-3.5 text-slate-500" /> Export routes
          </button>
        </div>

        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        {!s && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading transportation...</p>}

        {s && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {cards.map(({ label, value, note, icon: Icon, color }) => (
                <div key={label} className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
                  <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span><Icon className={`w-4 h-4 ${color}`} /></div>
                  <div className="text-2xl font-bold text-slate-900 mt-1">{value}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{note}</div>
                </div>
              ))}
            </div>

            {delayedRoutes.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <div className="text-xs text-amber-900">
                  <p className="font-semibold">Delays reported today</p>
                  <p className="mt-0.5">{delayedRoutes.map((r) => `${r.route_name} (${r.delayed_today} delayed trip${r.delayed_today === 1 ? '' : 's'}, ${r.provider_name})`).join(' · ')}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">
              <div className="xl:col-span-3 bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2"><Radio className="w-4 h-4 text-blue-600" /> Live network map</h2>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${buses.length ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                    {inService.length} driving · {depotDrives.length} to/from station · {restingAtDepot.length} at station{waitingAtStops.length ? ` · ${waitingAtStops.length} at stops` : ''}
                  </span>
                </div>
                <div className="h-[520px] rounded-lg overflow-hidden border border-slate-200 relative z-0">
                  <MapContainer center={[30.015, 31.72]} zoom={12} zoomAnimation={false} style={{ height: '100%', width: '100%' }}>
                    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <FitRoutes tracks={tracks} />
                    {tracks.map((t) => (
                      <Polyline key={`r-${t.routeId}`} positions={t.path.map((p) => [p.lat, p.lng])}
                        pathOptions={{ color: t.color, weight: selectedRoute === t.routeId ? 7 : 4, opacity: selectedRoute && selectedRoute !== t.routeId ? 0.35 : 0.85 }}
                        eventHandlers={{ click: () => setSelectedRoute(t.routeId) }} />
                    ))}
                    {tracks.filter((t) => t.depot).flatMap((t) => [t.depot.outTrack, t.depot.inTrack].filter(Boolean).map((leg, k) => (
                      <Polyline key={`d-${t.routeId}-${k}`} positions={leg.path.map((p) => [p.lat, p.lng])} pathOptions={{ color: t.color, weight: 2, opacity: 0.45, dashArray: '6 8' }} />
                    )))}
                    {tracks.flatMap((t) => t.stops.map((stop) => (
                      <CircleMarker key={`s-${t.routeId}-${stop.index}`} center={[stop.lat, stop.lng]} radius={4} pathOptions={{ color: t.color, fillColor: '#fff', fillOpacity: 1, weight: 2 }}>
                        <Tooltip>{stop.name} · {t.routeName}</Tooltip>
                      </CircleMarker>
                    )))}
                    {/* Stations: badge = buses resting there right now */}
                    {stations.map((st) => (
                      <StationMarker key={`dep-${st.depotId}`} station={st} color={st.color} busCount={st.resting} />
                    ))}
                    {/* Each bus at the station: resting before its next loop, or parked */}
                    {stationBuses.map((b) => (
                      <ParkedBusMarker key={`st-${b.busCode}`} stop={b} color={b.track.color} selected={selectedBus === b.busCode}
                        label={`${b.busCode} · ${stationText(b)}`} onSelect={() => setSelectedBus(b.busCode)} />
                    ))}
                    {/* Buses waiting at an end stop for their next trip */}
                    {waitingAtStops.map((w) => (
                      <ParkedBusMarker key={`wait-${w.trip.bus_code}`} stop={w.stop} color={w.track.color} selected={selectedBus === w.trip.bus_code}
                        label={`${w.trip.bus_code} · waiting at ${w.stop.name} · leaves ${clock(new Date(w.departsAtMs).toISOString())}`}
                        onSelect={() => setSelectedBus(w.trip.bus_code)} />
                    ))}
                    {/* Moving buses: animated along the road from their timetable */}
                    {depotDrives.map(({ trip, track, leg }) => (
                      <BusMarker key={`drive-${trip.round_id}`} track={leg} trip={{ ...trip, direction: 'forward' }} color="#94A3B8"
                        clockOffsetMs={live.offset} selected={selectedBus === trip.bus_code} onSelect={() => setSelectedBus(trip.bus_code)}
                        label={`${trip.bus_code} · ${trip.trip_type === 'depot_out' ? `leaving ${track.depot?.name || 'the depot'}` : `returning to ${track.depot?.name || 'the depot'}`} · not in service`} />
                    ))}
                    {inService.map(({ trip, track, state }) => (
                      <BusMarker key={`bus-${trip.round_id}`} track={track} trip={trip} color={track.color}
                        clockOffsetMs={live.offset} selected={selectedBus === trip.bus_code} onSelect={() => setSelectedBus(trip.bus_code)}
                        label={`${trip.bus_code} · ${track.routeName} · ${state.atStop ? `at ${state.atStop.name}` : `→ ${state.nextStop?.name || state.to?.name}`}${trip.delayed ? ' · delayed' : ''}`} />
                    ))}
                  </MapContainer>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full border-2 border-white shadow" style={{ background: tracks[0]?.color || '#2563EB' }} /> Driving (in service)</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full border-2 border-amber-400" style={{ background: tracks[0]?.color || '#2563EB' }} /> Delayed</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full border-2 border-dashed border-white opacity-70" style={{ background: tracks[0]?.color || '#2563EB' }} /> Waiting at stop</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-slate-400" /> To / from depot</span>
                  <span className="ml-auto text-slate-400">Simulated from each trip's timetable · {clock(new Date(nowMs).toISOString())}</span>
                </div>

                {/* Every bus and what it is doing right now */}
                <div className="border-t border-slate-100 pt-3">
                  <h3 className="text-xs font-semibold text-slate-700 mb-2">Fleet right now ({fleetRows.length})</h3>
                  {fleetRows.length === 0
                    ? <p className="text-xs text-slate-400">No buses are running or due in the next few hours.</p>
                    : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto">
                        {fleetRows.map((b) => (
                          <button key={b.code} type="button" onClick={() => setSelectedBus(selectedBus === b.code ? null : b.code)}
                            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left border ${selectedBus === b.code ? 'border-blue-300 bg-blue-50/60' : 'border-transparent hover:bg-slate-50'}`}>
                            <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${b.dim ? 'opacity-50' : ''}`} style={{ background: b.color }} />
                            <span className="text-xs font-semibold text-slate-800 w-16 flex-shrink-0">{b.code}</span>
                            <span className="text-[11px] text-slate-500 truncate flex-1">{b.text}</span>
                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0 ${b.badge[1]}`}>{b.badge[0]}</span>
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              </div>

              <div className="xl:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100"><h2 className="text-sm font-semibold text-slate-800">Bus routes ({s.routes.length})</h2></div>
                <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
                  {s.routes.map((r) => {
                    const color = tracks.find((t) => t.routeId === r.route_id)?.color || '#64748B'
                    const onRoad = buses.filter((b) => b.track.routeId === r.route_id && b.passenger).length
                    const badge = !r.is_active ? ['Inactive', 'bg-slate-100 text-slate-500']
                      : r.delayed_today > 0 ? [`${r.delayed_today} delayed`, 'bg-amber-50 text-amber-700']
                        : onRoad ? ['Running', 'bg-emerald-50 text-emerald-700']
                          : r.next_departure ? [`Next ${clock(r.next_departure)}`, 'bg-blue-50 text-blue-700'] : ['No more trips today', 'bg-slate-100 text-slate-500']
                    return (
                      <button key={r.route_id} onClick={() => setSelectedRoute(selectedRoute === r.route_id ? null : r.route_id)}
                        className={`w-full text-left p-4 ${selectedRoute === r.route_id ? 'bg-blue-50/60' : 'hover:bg-slate-50'}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 flex items-center gap-2"><span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} /> {r.route_name}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5 truncate">{r.stop_names || 'No stops yet'}</p>
                          </div>
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${badge[1]}`}>{badge[0]}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 mt-3 text-[11px]">
                          <div><span className="text-slate-400 block">Operator</span><span className="font-medium text-slate-800">{r.provider_name}</span></div>
                          <div><span className="text-slate-400 block">Fleet</span><span className="font-medium text-slate-800">{onRoad} / {r.buses} buses</span></div>
                          <div><span className="text-slate-400 block">Trips today</span><span className="font-medium text-slate-800">{r.trips_done} / {r.trips_today}</span></div>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-2 flex items-center gap-1">
                          <Building2 className="w-3 h-3" /> {r.depot_name || 'No depot'} · {r.frequency_minutes ? `every ${r.frequency_minutes} min, ${r.service_start?.slice(0, 5)}–${r.service_end?.slice(0, 5)}` : 'no timetable'}
                        </p>
                      </button>
                    )
                  })}
                  {s.routes.length === 0 && <p className="p-8 text-center text-xs text-slate-400">No bus routes yet. Transport providers create them in the provider portal.</p>}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  )
}
