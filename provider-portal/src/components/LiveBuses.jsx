import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useMap } from 'react-leaflet'
import RouteMap from './RouteMap'
import BusMarker from './BusMarker'
import { buildRouteTracks, getBusState, tripsByBus, formatSeconds } from '../utils/busSimulation'
import { SERVICE_TIME_ZONE, serviceTime } from '../api/roundsApi'
import { Play, Pause, Radio, History, Bus, Check } from 'lucide-react'

const SPEEDS = [1, 10, 60]
const PANEL_REFRESH_MS = 250
const BUS_COLORS = ['#2563EB', '#7C3AED', '#0891B2', '#DB2777', '#059669', '#D97706', '#DC2626']

function clockLabel(ms) {
  return new Date(ms).toLocaleTimeString('en-GB', {
    timeZone: SERVICE_TIME_ZONE, hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

const STATUS_STYLE = {
  moving: ['Moving', 'bg-blue-50 text-blue-600'],
  at_stop: ['At stop', 'bg-emerald-50 text-emerald-600'],
  to_route: ['Leaving depot', 'bg-slate-100 text-slate-600'],
  to_depot: ['To depot', 'bg-slate-100 text-slate-600'],
  resting: ['Resting', 'bg-amber-50 text-amber-600'],
  depot: ['At depot', 'bg-slate-100 text-slate-500'],
  off_duty: ['Done for the day', 'bg-slate-100 text-slate-400'],
  idle: ['No trips', 'bg-slate-100 text-slate-400'],
}

function directionLabel(trip) {
  if (!trip) return ''
  if (trip.trip_type === 'depot_out') return 'Depot → first stop'
  if (trip.trip_type === 'depot_in') return 'Last stop → depot'
  return trip.direction === 'backward' ? 'Return (Line B)' : 'Outbound'
}

// One line describing what the bus is doing now
function statusText(s, depotName) {
  switch (s.status) {
    case 'at_stop':
      return `At ${s.atStop.name} · leaves in ${formatSeconds(s.departsInSeconds)}`
    case 'moving':
      return s.nextStop
        ? `Driving to ${s.nextStop.name} · arrives in ${formatSeconds(s.nextStopEtaSeconds)}`
        : 'Driving'
    case 'to_route':
      return `Driving from ${depotName || 'the depot'} to the first stop · ${formatSeconds(s.nextStopEtaSeconds)} left`
    case 'to_depot':
      return `Driving back to ${depotName || 'the depot'} · ${formatSeconds(s.nextStopEtaSeconds)} left`
    case 'resting':
      return `Resting at ${s.stop?.name || 'the end stop'}${s.restSeconds != null ? ` for ${formatSeconds(s.restSeconds)}` : ''} · next trip ${serviceTime(s.nextTrip.start_at)} (in ${formatSeconds(s.nextInSeconds)})`
    case 'depot':
      return s.nextTrip
        ? `At ${depotName || 'the depot'} · next trip ${serviceTime(s.nextTrip.start_at)} (in ${formatSeconds(s.nextInSeconds)})`
        : `At ${depotName || 'the depot'} · no more trips today`
    case 'off_duty':
      return `Finished at ${s.stop?.name || 'the end stop'} · no more trips today`
    default:
      return 'No trips on this day'
  }
}

// Pans the map to the chosen bus once when it is picked
function FollowBus({ position, selectKey }) {
  const map = useMap()
  const posRef = useRef(position)
  useEffect(() => { posRef.current = position })
  useEffect(() => {
    const p = posRef.current
    if (selectKey && p && Number.isFinite(p[0])) map.panTo(p, { animate: true })
  }, [selectKey, map])
  return null
}

/**
 * Route map with the route's buses moving on it, plus a list of what each bus
 * is doing. Live = the real clock (today only); Replay = any time of the shown
 * day, at x1 / x10 / x60.
 */
export default function LiveBuses({ route, trips, date, isToday, onGoLive, selectedBus, onSelectBus, color = '#2563EB' }) {
  const tracks = useMemo(() => buildRouteTracks(route), [route])
  const byBus = useMemo(() => tripsByBus(trips), [trips])

  // Bus list: buses with trips, then assigned buses without any on this day
  const busCodes = useMemo(() => {
    const codes = [...byBus.keys()]
    for (const b of route.buses || []) if (!codes.includes(b.code)) codes.push(b.code)
    return codes
  }, [byBus, route.buses])

  // Replay range: the day's trips with a little margin
  const range = useMemo(() => {
    const active = trips.filter((t) => t.state !== 'cancelled')
    if (!active.length) return null
    const start = Math.min(...active.map((t) => Date.parse(t.start_at))) - 10 * 60000
    const end = Math.max(...active.map((t) => Date.parse(t.end_at))) + 10 * 60000
    return { start, end }
  }, [trips])

  // ---- Clock ----
  const clockRef = useRef({ mode: isToday ? 'live' : 'replay', playing: true, speed: 1, anchorReal: Date.now(), anchorSim: null })
  const rangeRef = useRef(range)
  useEffect(() => { rangeRef.current = range }, [range])

  const clock = useCallback(() => {
    const c = clockRef.current
    if (c.mode === 'live') return Date.now()
    const r = rangeRef.current
    const base = c.anchorSim ?? r?.start ?? Date.now()
    const t = c.playing ? base + (Date.now() - c.anchorReal) * c.speed : base
    return r ? Math.min(r.end, Math.max(r.start, t)) : t
  }, [])

  const [view, setView] = useState({ mode: clockRef.current.mode, playing: true, speed: 1 })
  const [nowMs, setNowMs] = useState(() => clock())

  function setClock(patch) {
    const c = clockRef.current
    const current = clock()
    Object.assign(c, { anchorSim: current, anchorReal: Date.now() }, patch)
    setView({ mode: c.mode, playing: c.playing, speed: c.speed })
    setNowMs(clock())
  }

  // New day → live if it is today, otherwise replay from the first trip
  useEffect(() => {
    Object.assign(clockRef.current, isToday
      ? { mode: 'live' }
      : { mode: 'replay', anchorSim: null, anchorReal: Date.now(), playing: true })
    const c = clockRef.current
    setView({ mode: c.mode, playing: c.playing, speed: c.speed })
  }, [date, isToday])

  useEffect(() => {
    const id = setInterval(() => setNowMs(clock()), PANEL_REFRESH_MS)
    return () => clearInterval(id)
  }, [clock])

  const states = busCodes.map((code, i) => ({
    code,
    color: BUS_COLORS[i % BUS_COLORS.length],
    trips: byBus.get(code) || [],
    state: getBusState(tracks, byBus.get(code) || [], nowMs),
  }))
  const selected = states.find((b) => b.code === selectedBus) || null
  const onRoad = states.filter((b) => ['moving', 'at_stop', 'to_route', 'to_depot'].includes(b.state.status)).length

  const extraMarkers = tracks.depot
    ? [{ key: 'depot', lat: tracks.depot.lat, lng: tracks.depot.lng, label: route.depot_name || 'Depot' }]
    : []

  return (
    <div className="space-y-3">
      {/* Clock controls */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => (isToday ? setClock({ mode: 'live' }) : onGoLive())}
            className={`flex items-center gap-1 px-2.5 py-1.5 font-semibold ${view.mode === 'live' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            <Radio className="w-3.5 h-3.5" /> Live
          </button>
          <button
            type="button"
            disabled={!range}
            onClick={() => setClock({ mode: 'replay', playing: true })}
            className={`flex items-center gap-1 px-2.5 py-1.5 font-semibold border-l border-slate-200 disabled:opacity-40 ${view.mode === 'replay' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
          >
            <History className="w-3.5 h-3.5" /> Replay
          </button>
        </div>

        {view.mode === 'replay' && range && (
          <>
            <button
              type="button"
              onClick={() => setClock({ playing: !view.playing })}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              aria-label={view.playing ? 'Pause' : 'Play'}
            >
              {view.playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setClock({ speed: s })}
                  className={`px-2 py-1.5 font-semibold ${s > 1 ? 'border-l border-slate-200' : ''} ${view.speed === s ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                >
                  ×{s}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={range.start}
              max={range.end}
              step={15000}
              value={Math.min(range.end, Math.max(range.start, nowMs))}
              onChange={(e) => setClock({ anchorSim: Number(e.target.value) })}
              className="flex-1 min-w-[140px] accent-blue-600"
              aria-label="Replay time"
            />
          </>
        )}

        <span className={`ml-auto font-mono font-semibold ${view.mode === 'live' ? 'text-emerald-600' : 'text-blue-600'}`}>
          {clockLabel(nowMs)}
        </span>
      </div>

      <RouteMap
        points={route.points}
        secondaryPoints={route.paths?.backward || []}
        stops={route.stops}
        twinStops={route.stops}
        fitKey={`view-${route.route_id}`}
        height={340}
        color={color}
        extraMarkers={extraMarkers}
      >
        {states.filter((b) => b.trips.length).map((b, i, list) => (
          <BusMarker
            key={`${b.code}-${route.route_id}`}
            slot={i}
            slots={list.length}
            tracks={tracks}
            busTrips={b.trips}
            clock={clock}
            busCode={b.code}
            color={b.color}
            status={b.state.status}
            delayed={b.state.trip?.status === 'delayed'}
            selected={selectedBus === b.code}
            onSelect={onSelectBus}
            label={`${b.code} · ${STATUS_STYLE[b.state.status][0]}`}
          />
        ))}
        <FollowBus
          position={selected && Number.isFinite(selected.state.lat) ? [selected.state.lat, selected.state.lng] : null}
          selectKey={selectedBus}
        />
      </RouteMap>

      {/* Bus list */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Buses on this route</div>
          <div className="text-[11px] text-slate-500">{onRoad} of {states.length} on the road</div>
        </div>
        {states.length === 0 ? (
          <p className="text-xs text-slate-500">No buses are assigned to this route.</p>
        ) : (
          <div className="space-y-2">
            {states.map((b) => {
              const s = b.state
              const [label, style] = STATUS_STYLE[s.status]
              const isSel = selectedBus === b.code
              const onTrip = s.kind === 'trip'
              return (
                <button
                  key={b.code}
                  type="button"
                  onClick={() => onSelectBus(isSel ? null : b.code)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${isSel ? 'border-blue-400 bg-blue-50/40' : 'border-slate-200/80 hover:border-slate-300 bg-white'}`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: b.color }}>
                      <Bus className="w-3.5 h-3.5 text-white" />
                    </span>
                    <span className="text-xs font-bold text-slate-900">{b.code}</span>
                    {onTrip && <span className="text-[11px] text-slate-500">{directionLabel(s.trip)}</span>}
                    {s.trip?.status === 'delayed' && <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-amber-50 text-amber-600">Delayed</span>}
                    <span className={`ml-auto px-2 py-0.5 text-[10px] font-semibold rounded ${style}`}>{label}</span>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1.5">{statusText(s, route.depot_name)}</div>
                  {onTrip && (
                    <div className="mt-2">
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${Math.round(s.progress * 100)}%`, background: b.color }} />
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                        <span>{serviceTime(s.trip.start_at)} · {formatSeconds(s.elapsedSeconds)} driven</span>
                        <span>{formatSeconds(s.totalSeconds - s.elapsedSeconds)} left · arrives {serviceTime(s.trip.end_at)}</span>
                      </div>
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Stop-by-stop times of the selected bus's trip */}
      {selected?.state.stops && (
        <div className="rounded-lg border border-slate-200/80 p-3">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">
            {selected.code} · {directionLabel(selected.state.trip)} · stop times
          </div>
          <ol className="space-y-1.5 text-xs">
            {selected.state.stops.map(({ stop, atMs, passed, current }) => (
              <li key={stop.index} className="flex items-center gap-2">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                  current ? 'bg-emerald-500' : passed ? 'bg-slate-300' : 'border-2 border-slate-300 bg-white'
                }`}>
                  {passed && <Check className="w-2.5 h-2.5 text-white" />}
                </span>
                <span className={`${passed ? 'text-slate-400' : 'text-slate-800'} ${current ? 'font-bold' : 'font-medium'}`}>{stop.name}</span>
                <span className="ml-auto font-mono text-slate-500">{clockLabel(atMs).slice(0, 5)}</span>
                <span className="w-24 text-right text-[11px] text-slate-400">
                  {current ? 'here now' : passed ? 'passed' : `in ${formatSeconds((atMs - nowMs) / 1000)}`}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
