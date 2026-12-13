import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import RouteMap from '../components/RouteMap'
import { getRoute, previewRoute, saveRoute, WEEK_DAYS, MIN_FREQUENCY } from '../api/routesApi'
import { getBuses } from '../api/busesApi'
import { getDepots } from '../api/depotsApi'
import { AlertCircle, ArrowDown, ArrowUp, Loader2, MapPin, Search, Trash2, Info } from 'lucide-react'

const ALL_DAYS = WEEK_DAYS.map((d) => d.value)
const DEFAULT_SCHEDULE = {
  service_start: '06:00',
  service_end: '22:00',
  frequency_minutes: 15,
  service_days: ALL_DAYS,
  bus_ids: [],
}

const inputBase = 'w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'

function Section({ title, subtitle, children }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export default function RouteEditor() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [name, setName] = useState('')
  const [stops, setStops] = useState([])
  const [runBuses, setRunBuses] = useState(true)
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE)
  const [buses, setBuses] = useState([])
  const [depots, setDepots] = useState([])
  const [depotId, setDepotId] = useState('')
  const [restMinutes, setRestMinutes] = useState('4')
  const [selectedStop, setSelectedStop] = useState(null)
  const [placeQuery, setPlaceQuery] = useState('')
  const [placeResults, setPlaceResults] = useState([])
  const [placeSearching, setPlaceSearching] = useState(false)
  const [preview, setPreview] = useState(null)
  const [previewing, setPreviewing] = useState(false)
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  // Load the provider's buses, and the route when editing
  useEffect(() => {
    let cancelled = false
    Promise.all([getBuses(), getDepots(), isEdit ? getRoute(id) : Promise.resolve(null)])
      .then(([busData, depotData, route]) => {
        if (cancelled) return
        setBuses(busData.buses.filter((b) => b.status !== 'retired'))
        setDepots(depotData)
        if (route) {
          setName(route.route_name)
          setStops(twinOffset(route.stops.map((s) => ({ name: s.name, lat: s.lat, lng: s.lng, twin_lat: s.twin_lat, twin_lng: s.twin_lng }))))
          setPreview({ points: route.points, trip_minutes: route.trip_minutes })
          if (route.schedule) setSchedule(route.schedule)
          else setRunBuses(false)
          setDepotId(route.depot_id ? String(route.depot_id) : '')
          setRestMinutes(route.rest_minutes ? String(route.rest_minutes) : '4')
        } else if (depotData.length === 1) {
          setDepotId(String(depotData[0].depot_id))
        }
      })
      .catch((err) => { if (!cancelled) setLoadError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id, isEdit])

  // Rebuild the road path shortly after stops, depot or frequency change
  const stopsKey = stops.map((s) => `${s.lat.toFixed(6)},${s.lng.toFixed(6)},${s.twin_lat?.toFixed(6)},${s.twin_lng?.toFixed(6)}`).join(';')
  const frequency = Number(schedule.frequency_minutes)
  useEffect(() => {
    if (loading || stops.length < 2) return undefined
    const timer = setTimeout(async () => {
      setPreviewing(true)
      try {
        setPreview(await previewRoute(
          stops.map((s, i) => ({
            name: s.name || `Stop ${i + 1}`,
            lat: s.lat,
            lng: s.lng,
            twin_lat: s.twin_lat,
            twin_lng: s.twin_lng,
          })),
          frequency,
          { depotId: depotId ? Number(depotId) : null, restMinutes: Number(restMinutes) || 4 }
        ))
      } catch (err) {
        setPreview((p) => ({ ...p, warning: err.message }))
      } finally {
        setPreviewing(false)
      }
    }, 900)
    return () => clearTimeout(timer)
    // Only when positions, depot or frequency change, not on every name keystroke
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopsKey, frequency, depotId, restMinutes, loading])

  function twinOffset(list) {
    return list.map((s, i) => {
      let dx = 0, dy = 1
      if (i < list.length - 1) { dx = list[i + 1].lng - s.lng; dy = list[i + 1].lat - s.lat }
      else if (i > 0) { dx = s.lng - list[i - 1].lng; dy = s.lat - list[i - 1].lat }
      const len = Math.hypot(dx, dy) || 1
      const rx = dy / len
      const ry = -dx / len
      const meters = 15
      const dLat = (ry * meters) / 111320
      const dLng = (rx * meters) / (111320 * Math.cos((s.lat * Math.PI) / 180) || 1)
      return { ...s, twin_lat: s.lat + dLat, twin_lng: s.lng + dLng }
    })
  }

  function addStop(pos) {
    setStops((list) => twinOffset([...list, { name: `Stop ${list.length + 1}`, ...pos }]))
    setSelectedStop(stops.length)
  }

  function addStopFromPlace(place) {
    setStops((list) => twinOffset([...list, { name: place.name, lat: place.lat, lng: place.lng }]))
    setSelectedStop(stops.length)
    setPlaceQuery('')
    setPlaceResults([])
  }

  // Search places via OpenStreetMap Nominatim so a station can be added by name
  useEffect(() => {
    const trimmed = placeQuery.trim()
    if (trimmed.length < 2) {
      setPlaceResults([])
      return undefined
    }
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      setPlaceSearching(true)
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(trimmed)}&countrycodes=eg&limit=6`
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) throw new Error('search failed')
        const data = await res.json()
        setPlaceResults((data || []).map((item) => ({
          id: item.place_id,
          name: item.name || item.display_name.split(',')[0],
          displayName: item.display_name,
          lat: Number(item.lat),
          lng: Number(item.lon),
        })))
      } catch (err) {
        if (err.name !== 'AbortError') setPlaceResults([])
      } finally {
        if (!controller.signal.aborted) setPlaceSearching(false)
      }
    }, 400)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [placeQuery])

  function moveStop(index, pos) {
    setStops((list) => twinOffset(list.map((s, i) => (i === index ? { ...s, ...pos } : s))))
  }

  // Drag the paired stop on the other side of the road
  function moveTwin(index, pos) {
    setStops((list) => list.map((s, i) => (i === index ? { ...s, ...pos } : s)))
  }

  function renameStop(index, value) {
    setStops((list) => list.map((s, i) => (i === index ? { ...s, name: value } : s)))
  }

  function reorderStop(index, delta) {
    setStops((list) => {
      const next = [...list]
      const target = index + delta
      if (target < 0 || target >= next.length) return list
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
    setSelectedStop(index + delta)
  }

  function removeStop(index) {
    setStops((list) => list.filter((_, i) => i !== index))
    setSelectedStop(null)
  }

  function toggleDay(day) {
    setSchedule((s) => ({
      ...s,
      service_days: s.service_days.includes(day) ? s.service_days.filter((d) => d !== day) : [...s.service_days, day],
    }))
  }

  function toggleBus(busId) {
    setSchedule((s) => ({
      ...s,
      bus_ids: s.bus_ids.includes(busId) ? s.bus_ids.filter((b) => b !== busId) : [...s.bus_ids, busId],
    }))
  }

  // Same checks as the server, so most mistakes show before saving
  function validate() {
    if (name.trim().length < 2) return 'Enter a route name (at least 2 characters).'
    if (stops.length < 2) return 'Add at least 2 stops by clicking on the map.'
    const unnamed = stops.findIndex((s) => !s.name.trim())
    if (unnamed >= 0) return `Give stop ${unnamed + 1} a name.`
    if (runBuses) {
      if (!schedule.service_start || !schedule.service_end) return 'Enter the service hours.'
      if (schedule.service_end <= schedule.service_start) return 'The end time must be after the start time.'
      if (!depotId && (!Number.isInteger(frequency) || frequency < MIN_FREQUENCY)) return `Frequency must be at least ${MIN_FREQUENCY} minutes, so buses are at least ${MIN_FREQUENCY} minutes apart.`
      if (!schedule.service_days.length) return 'Choose at least one service day.'
      if (!schedule.bus_ids.length) return 'Choose the buses that run this route.'
      if (preview?.required_buses && schedule.bus_ids.length < preview.required_buses) {
        return `A bus every ${frequency} min needs at least ${preview.required_buses} buses. You chose ${schedule.bus_ids.length}.`
      }
    }
    return ''
  }

  async function handleSave(e) {
    e.preventDefault()
    const problem = validate()
    setSaveError(problem)
    if (problem) return

    setSaving(true)
    try {
      const result = await saveRoute(id, {
        route_name: name.trim(),
        depot_id: depotId ? Number(depotId) : null,
        rest_minutes: Number(restMinutes) || 4,
        stops: stops.map((s) => ({ name: s.name.trim(), lat: s.lat, lng: s.lng, twin_lat: s.twin_lat, twin_lng: s.twin_lng })),
        // Station loops ignore the frequency (buses loop non-stop); send a valid placeholder
        schedule: runBuses ? { ...schedule, frequency_minutes: depotId && !(frequency >= MIN_FREQUENCY) ? 15 : frequency } : null,
      })
      const msg = [
        `${result.route.route_name} saved.`,
        runBuses ? `${result.trips_created} trips planned for the next 7 days.` : 'No buses run on it yet.',
        result.warning,
      ].filter(Boolean).join(' ')
      navigate(`/transportation/routes?route=${result.route.route_id}`, { state: { notice: msg } })
    } catch (err) {
      setSaveError(err.message)
      setSaving(false)
    }
  }

  const title = isEdit ? 'Edit route' : 'Add route'
  const usableBuses = buses.filter((b) => b.status === 'available')
  const needed = runBuses ? preview?.required_buses : null

  if (loading || loadError) {
    return (
      <ProviderLayout title={title} breadcrumb="Transportation">
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading...</div>
        ) : (
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 text-xs text-rose-700 space-y-2" role="alert">
            <p>{loadError}</p>
            <Link to="/transportation/routes" className="font-semibold text-blue-600 hover:underline">Back to routes</Link>
          </div>
        )}
      </ProviderLayout>
    )
  }

  return (
    <ProviderLayout title={title} breadcrumb="Transportation">
      <form onSubmit={handleSave} noValidate className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Add stops on the map, then set when buses run. Citizens see the route and its buses as soon as you save.
            </p>
          </div>
          <div className="flex items-center space-x-2.5">
            <Link to="/transportation/routes" className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold bg-white">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {saving ? 'Saving...' : 'Save route'}
            </button>
          </div>
        </div>

        {saveError && (
          <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-700" role="alert">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Map + stops */}
          <div className="lg:col-span-3 space-y-6">
            <Section title="Route & stops" subtitle="The bus drives the stops in this order, then back the other way.">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Route name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={150}
                  placeholder="e.g. Route 45 · Government District"
                  className={inputBase}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Depot (station)</label>
                  <select value={depotId} onChange={(e) => setDepotId(e.target.value)} className={inputBase}>
                    <option value="">No depot</option>
                    {depots.filter((d) => d.is_active).map((d) => (
                      <option key={d.depot_id} value={d.depot_id}>{d.depot_name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Rest at depot (minutes)</label>
                  <input type="number" min="1" max="120" value={restMinutes} onChange={(e) => setRestMinutes(e.target.value)} className={inputBase} />
                </div>
              </div>

              {/* Place search to add a station by name */}
              <div className="relative">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Search a place to add as a station</label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={placeQuery}
                    onChange={(e) => setPlaceQuery(e.target.value)}
                    placeholder="e.g. Parliament of Egypt, monorail station..."
                    className={`${inputBase} pl-9`}
                  />
                  {placeSearching && <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />}
                </div>
                {placeResults.length > 0 && (
                  <ul className="absolute z-[1000] mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-56 overflow-auto">
                    {placeResults.map((place) => (
                      <li key={place.id}>
                        <button
                          type="button"
                          onClick={() => addStopFromPlace(place)}
                          className="w-full text-left px-3 py-2 hover:bg-slate-50 text-xs"
                        >
                          <div className="font-semibold text-slate-800 truncate">{place.name}</div>
                          <div className="text-[11px] text-slate-500 truncate">{place.displayName}</div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <RouteMap
                points={preview?.points || []}
                secondaryPoints={preview?.backward_points || []}
                stops={stops}
                twinStops={stops}
                editable
                onAddStop={addStop}
                onMoveStop={moveStop}
                onMoveTwin={moveTwin}
                selectedIndex={selectedStop}
                onSelectStop={setSelectedStop}
                extraMarkers={[
                  ...depots.filter((d) => depotId && String(d.depot_id) === depotId).map((d) => ({ key: `depot-${d.depot_id}`, lat: d.lat, lng: d.lng, label: `${d.depot_name} (depot)` })),
                ]}
                hint="Click the map to add a stop · drag a stop or its paired dot to move it"
                fitKey={isEdit ? `route-${id}` : 'new'}
                height={360}
              />

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                {previewing && <span className="flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Finding the road path...</span>}
                {!previewing && preview?.distance_km != null && <span>{preview.distance_km} km by road</span>}
                {!previewing && preview?.trip_minutes != null && <span>Trip time ≈ {preview.trip_minutes} min one way</span>}
                {!previewing && preview?.depot_out_minutes > 0 && <span>Depot drive ≈ {preview.depot_out_minutes} min out / {preview.depot_in_minutes} min back</span>}
                {!previewing && preview?.cycle_minutes != null && <span>Full cycle ≈ {preview.cycle_minutes} min incl. rest</span>}
                {preview?.warning && <span className="text-amber-600">{preview.warning}</span>}
              </div>

              {/* Stops list */}
              {stops.length === 0 ? (
                <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 rounded-lg p-3">
                  <MapPin className="w-4 h-4 text-slate-400" /> Click on the map where the first stop is.
                </div>
              ) : (
                <ol className="space-y-1.5">
                  {stops.map((stop, i) => (
                    <li
                      key={i}
                      className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 ${selectedStop === i ? 'border-blue-300 bg-blue-50/40' : 'border-slate-100'}`}
                    >
                      <span className={`w-6 h-6 rounded-full text-[11px] font-bold text-white flex items-center justify-center flex-shrink-0 ${i === 0 ? 'bg-green-600' : i === stops.length - 1 ? 'bg-red-600' : 'bg-blue-600'}`}>
                        {i + 1}
                      </span>
                      <input
                        type="text"
                        value={stop.name}
                        onChange={(e) => renameStop(i, e.target.value)}
                        onFocus={() => setSelectedStop(i)}
                        maxLength={150}
                        aria-label={`Stop ${i + 1} name`}
                        className="flex-1 px-2 py-1 border border-transparent hover:border-slate-200 focus:border-blue-500 rounded text-xs text-slate-900 focus:outline-none"
                      />
                      {stops.length === 1 ? (
                        <span className="text-[10px] font-bold text-slate-500 px-1.5">Start & End</span>
                      ) : i === 0 ? (
                        <span className="text-[10px] font-bold text-emerald-600 px-1.5">Start</span>
                      ) : i === stops.length - 1 ? (
                        <span className="text-[10px] font-bold text-rose-600 px-1.5">End</span>
                      ) : null}
                      <button type="button" onClick={() => reorderStop(i, -1)} disabled={i === 0} aria-label="Move up" className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30">
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => reorderStop(i, 1)} disabled={i === stops.length - 1} aria-label="Move down" className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => removeStop(i)} aria-label="Remove stop" className="p-1 text-slate-400 hover:text-rose-600">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </Section>
          </div>

          {/* Schedule */}
          <div className="lg:col-span-2 space-y-6">
            <Section title="Schedule" subtitle="When buses run on this route.">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input type="checkbox" checked={runBuses} onChange={(e) => setRunBuses(e.target.checked)} className="rounded border-slate-300" />
                Run buses on this route
              </label>

              {runBuses && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Start time *</label>
                      <input type="time" value={schedule.service_start} onChange={(e) => setSchedule((s) => ({ ...s, service_start: e.target.value }))} className={inputBase} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">End time *</label>
                      <input type="time" value={schedule.service_end} onChange={(e) => setSchedule((s) => ({ ...s, service_end: e.target.value }))} className={inputBase} />
                    </div>
                  </div>

                  {depotId ? (
                    // Station loop: no frequency — the chosen buses loop non-stop, staggered by the rest time
                    <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3 text-[11px] text-emerald-900">
                      <p className="font-semibold">Continuous loop through the station</p>
                      <p className="mt-0.5">
                        Each bus rests {restMinutes || 4} min at the station, then goes again.
                        {schedule.bus_ids.length > 1
                          ? ` Your ${schedule.bus_ids.length} buses leave ${Number(restMinutes) || 4} min apart (bus 1, then bus 2 after ${Number(restMinutes) || 4} min, bus 3 after ${2 * (Number(restMinutes) || 4)} min…).`
                          : ' Choose more buses below for more departures.'}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">A bus every (minutes) *</label>
                      <input
                        type="number"
                        min={MIN_FREQUENCY}
                        max="240"
                        step="5"
                        value={schedule.frequency_minutes}
                        onChange={(e) => setSchedule((s) => ({ ...s, frequency_minutes: e.target.value }))}
                        className={inputBase}
                      />
                      <p className="text-[11px] text-slate-400 mt-1">At least {MIN_FREQUENCY} minutes, so buses never arrive together.</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Days *</label>
                    <div className="flex flex-wrap gap-1.5">
                      {WEEK_DAYS.map((d) => {
                        const on = schedule.service_days.includes(d.value)
                        return (
                          <button
                            key={d.value}
                            type="button"
                            onClick={() => toggleDay(d.value)}
                            aria-pressed={on}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${on ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}
                          >
                            {d.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-slate-700">Buses *</label>
                      {needed != null && (
                        <span className={`text-[11px] font-medium ${schedule.bus_ids.length >= needed ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {schedule.bus_ids.length} of {needed} needed
                        </span>
                      )}
                    </div>
                    {buses.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        You have no buses yet. <Link to="/transportation/buses" className="text-blue-600 font-semibold hover:underline">Add buses</Link> first.
                      </p>
                    ) : (
                      <div className="space-y-1 max-h-48 overflow-y-auto">
                        {buses.map((b) => {
                          const usable = b.status === 'available'
                          return (
                            <label key={b.bus_id} className={`flex items-center gap-2 text-xs rounded-lg px-2 py-1.5 ${usable ? 'hover:bg-slate-50 cursor-pointer' : 'opacity-50'}`}>
                              <input
                                type="checkbox"
                                disabled={!usable}
                                checked={schedule.bus_ids.includes(b.bus_id)}
                                onChange={() => toggleBus(b.bus_id)}
                                className="rounded border-slate-300"
                              />
                              <span className="font-semibold text-slate-800">{b.code}</span>
                              <span className="text-slate-500">{b.license_plate}</span>
                              {!usable && <span className="ml-auto text-[10px] text-orange-600">{b.status}</span>}
                            </label>
                          )
                        })}
                      </div>
                    )}
                    {usableBuses.length > 0 && needed != null && usableBuses.length < needed && (
                      <p className="text-[11px] text-amber-600 mt-1">
                        You have {usableBuses.length} available bus{usableBuses.length === 1 ? '' : 'es'}. Use a longer frequency or add buses.
                      </p>
                    )}
                  </div>
                </>
              )}
            </Section>

            <div className="flex items-start gap-2 bg-blue-50/60 border border-blue-100 rounded-xl p-4 text-[11px] text-slate-600">
              <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
              <p>
                Saving plans every trip for the next 7 days.{' '}
                {depotId
                  ? `Each bus leaves the station, drives from the first stop to the last stop, goes straight back to the station, rests ${restMinutes || 4} minutes there and starts again, all day. The buses are staggered so they never leave in the same minute.`
                  : `Each bus drives line A, rests at the last stop, then drives line B back. Trips start at least ${MIN_FREQUENCY} minutes apart.`}
                {' '}A bus is never on two trips at once.
              </p>
            </div>
          </div>
        </div>
      </form>
    </ProviderLayout>
  )
}
