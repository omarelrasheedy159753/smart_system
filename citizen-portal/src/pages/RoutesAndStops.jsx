import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Radio, Search } from 'lucide-react';
import { MapContainer, TileLayer, Polyline, CircleMarker, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { getRoutes, getLiveTrips } from '../api/transportationApi';
import BusMarker, { ParkedBusMarker } from '../components/BusMarker';
import {
  buildTrack,
  getWaitingBuses,
  routeColor,
  routeNumber,
  getStopSchedule,
  getNextTripArrival,
  formatDuration,
} from '../utils/busSimulation';

const LIVE_REFRESH_MS = 30000;

function clockTime(ms) {
  return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function minutesUntil(ms, nowMs) {
  const min = Math.round((ms - nowMs) / 60000);
  return min <= 0 ? 'now' : `in ${min} min`;
}

function formatKm(meters) {
  return `${(meters / 1000).toFixed(1)} km`;
}

// Small read-only map of one route, with its buses driving or waiting
function RouteMiniMap({ track, running = [], waiting = [], clockOffsetMs = 0 }) {
  const bounds = track.path.map((p) => [p.lat, p.lng]);
  const last = track.stops.length - 1;

  return (
    <MapContainer
      key={track.routeId}
      bounds={bounds}
      boundsOptions={{ padding: [20, 20] }}
      zoomControl={false}
      scrollWheelZoom={false}
      doubleClickZoom={false}
      dragging={false}
      touchZoom={false}
      keyboard={false}
      attributionControl={false}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Polyline positions={bounds} pathOptions={{ color: track.color, weight: 5, opacity: 0.85 }} />
      {track.stops.map((stop, i) => (
        <CircleMarker
          key={stop.index}
          center={[stop.lat, stop.lng]}
          radius={i === 0 || i === last ? 7 : 5}
          pathOptions={{
            color: track.color,
            fillColor: i === 0 ? '#22C55E' : i === last ? track.color : '#FFFFFF',
            fillOpacity: 1,
            weight: 2.5,
          }}
        >
          <Tooltip direction="top" offset={[0, -6]}>{stop.name}</Tooltip>
        </CircleMarker>
      ))}
      {track.stops.filter((s) => Number.isFinite(s.twin_lat) && Number.isFinite(s.twin_lng)).map((stop) => (
        <CircleMarker
          key={`twin-${stop.index}`}
          center={[stop.twin_lat, stop.twin_lng]}
          radius={4}
          pathOptions={{ color: track.color, fillColor: '#FFFFFF', fillOpacity: 1, weight: 1.5 }}
        >
          <Tooltip direction="top" offset={[0, -6]}>{stop.name} (other side)</Tooltip>
        </CircleMarker>
      ))}
      {running.map((trip) => (
        <BusMarker key={`bus-${trip.round_id}`} track={track} trip={trip} color={track.color} clockOffsetMs={clockOffsetMs} />
      ))}
      {waiting.map((w) => (
        <ParkedBusMarker
          key={`wait-${w.trip.bus_code}`}
          stop={w.stop}
          color={track.color}
          label={`${w.trip.bus_code} · waiting at ${w.stop.name} · leaves ${clockTime(w.departsAtMs)}`}
        />
      ))}
    </MapContainer>
  );
}

export default function RoutesAndStops() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    getRoutes()
      .then((data) => { if (!cancelled) setRoutes(data); })
      .catch((err) => { if (!cancelled) setLoadError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Keep "next bus" times fresh
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  // Trips planned by providers (running now and coming up)
  const [live, setLive] = useState({ trips: [], clockOffsetMs: 0 });
  useEffect(() => {
    let cancelled = false;
    async function loadLive() {
      try {
        const data = await getLiveTrips();
        if (!cancelled) setLive({ trips: data.trips, clockOffsetMs: Date.parse(data.server_time) - Date.now() });
      } catch {
        // Keep the last known trips; the next refresh tries again
      }
    }
    loadLive();
    const id = setInterval(loadLive, LIVE_REFRESH_MS);
    return () => { cancelled = true; clearInterval(id); };
  }, []);
  const nowMs = now + live.clockOffsetMs;

  // Same colors and order as the LiveTracking page
  const tracks = useMemo(
    () => routes
      .map((route, i) => {
        const track = buildTrack(route);
        return track && {
          ...track,
          color: routeColor(i),
          number: routeNumber(route.route_name, route.route_id),
          schedule: getStopSchedule(track),
        };
      })
      .filter(Boolean),
    [routes]
  );

  const query = search.trim().toLowerCase();
  const visibleTracks = tracks.filter((t) => (
    !query
    || t.routeName.toLowerCase().includes(query)
    || t.number.includes(query)
    || t.stops.some((s) => s.name.toLowerCase().includes(query))
  ));

  const active = visibleTracks.find((t) => t.routeId === activeId) || visibleTracks[0] || null;
  const firstStop = active?.stops[0];
  const lastStop = active?.stops.at(-1);
  const activeTrips = active
    ? live.trips.filter((t) => t.route_id === active.routeId && (t.trip_type || 'passenger') === 'passenger')
    : [];
  const activeSchedule = active ? routes.find((r) => r.route_id === active.routeId)?.schedule : null;
  const nextAtFirst = active ? getNextTripArrival(active, activeTrips, 0, nowMs, 'forward') : null;
  const runningTrips = activeTrips.filter((t) => Date.parse(t.start_at) <= nowMs && nowMs < Date.parse(t.end_at));
  const waitingBuses = active ? getWaitingBuses(new Map([[active.routeId, active]]), activeTrips, nowMs) : [];

  return (
    <main className="min-h-screen bg-gray-50" aria-label="Routes & Stops">
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Find your route.</h1>
          <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium bg-green-50 border border-green-200 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            {loading ? 'Loading...' : `${tracks.length} route${tracks.length === 1 ? '' : 's'} in service`}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search routes or stops"
            className="w-full border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
          />
        </div>

        {loadError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
            Could not load routes: {loadError}
          </div>
        )}

        {!loading && !loadError && !visibleTracks.length && (
          <div className="bg-white border border-gray-100 rounded-xl p-6 text-sm text-gray-500 text-center">
            {tracks.length ? 'No route or stop matches your search.' : 'No routes yet.'}
          </div>
        )}

        {/* Two column */}
        {active && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {/* Routes list */}
            <div className="lg:col-span-2 space-y-2">
              {visibleTracks.map((t) => {
                const middle = t.stops.slice(1, -1).map((s) => s.name);
                const isActive = active.routeId === t.routeId;
                return (
                  <button
                    key={t.routeId}
                    type="button"
                    onClick={() => setActiveId(t.routeId)}
                    className={`w-full text-left bg-white border rounded-xl p-3.5 shadow-sm hover:shadow-md transition-all ${
                      isActive ? 'border-l-4 border-gray-100' : 'border-gray-100'
                    }`}
                    style={isActive ? { borderLeftColor: t.color } : undefined}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className="font-bold rounded-md px-2 py-0.5 text-xs"
                        style={{ background: `${t.color}1A`, color: t.color }}
                      >
                        {t.number}
                      </span>
                      <span className="font-semibold text-gray-900 text-sm">{t.routeName}</span>
                    </div>
                    <p className="text-xs text-gray-500">{t.stops[0].name} → {t.stops.at(-1).name}</p>
                    {middle.length > 0 && (
                      <p className="text-[11px] text-gray-400 mt-0.5 truncate">via {middle.join(' • ')}</p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1 text-[11px] text-gray-500">
                        <Clock size={11} />
                        <span>
                          {t.stops.length} stops • {formatKm(t.length)} • {formatDuration(t.schedule.tripSeconds)}
                        </span>
                      </div>
                      <span className="text-xs text-blue-500 font-medium flex items-center gap-0.5">
                        View route <ArrowRight size={11} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Detail panel */}
            <div className="lg:col-span-3 space-y-3">
              <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
                {/* Header */}
                <div className="flex items-center justify-between mb-1 gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-bold rounded-md px-2 py-0.5 text-sm"
                      style={{ background: `${active.color}1A`, color: active.color }}
                    >
                      {active.number}
                    </span>
                    <h3 className="text-base font-bold text-gray-900">{active.routeName}</h3>
                  </div>
                  <Link
                    to={`/live-tracking?route=${active.routeId}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white rounded-lg px-3 py-1.5"
                    style={{ background: active.color }}
                  >
                    <Radio size={13} /> Track live
                  </Link>
                </div>
                <p className="text-xs text-gray-500 mb-3">
                  {firstStop.name} → {lastStop.name} • {formatKm(active.length)} • {formatDuration(active.schedule.tripSeconds)}
                </p>

                {/* Mini map */}
                <div className="rounded-xl overflow-hidden mb-3 border border-gray-100" style={{ height: 220 }}>
                  <RouteMiniMap track={active} running={runningTrips} waiting={waitingBuses} clockOffsetMs={live.clockOffsetMs} />
                </div>
                {(runningTrips.length > 0 || waitingBuses.length > 0) && (
                  <p className="text-[11px] text-gray-500 -mt-1 mb-3">
                    {runningTrips.length} bus{runningTrips.length === 1 ? '' : 'es'} driving
                    {waitingBuses.length > 0 && ` · ${waitingBuses.map((w) => `${w.trip.bus_code} waiting at ${w.stop.name} (leaves ${clockTime(w.departsAtMs)})`).join(' · ')}`}
                  </p>
                )}

                {/* Next bus (from the provider's timetable) */}
                <div className="mb-4 rounded-lg px-3 py-2 text-xs flex items-center gap-2" style={{ background: `${active.color}12`, color: active.color }}>
                  <Clock size={13} />
                  {nextAtFirst ? (
                    <span>
                      Next bus at <strong>{firstStop.name}</strong>: {clockTime(nextAtFirst.atMs)} ({minutesUntil(nextAtFirst.atMs, nowMs)}) · {nextAtFirst.trip.bus_code}
                      {nextAtFirst.trip.delayed ? ' · Delayed' : ''}
                    </span>
                  ) : activeSchedule ? (
                    <span>No more buses in the next few hours. Buses run {activeSchedule.service_start}–{activeSchedule.service_end}, every {activeSchedule.frequency_minutes} min.</span>
                  ) : (
                    <span>No buses are scheduled on this route yet.</span>
                  )}
                </div>
                {activeSchedule && (
                  <p className="text-[11px] text-gray-500 -mt-2 mb-3">
                    A bus every {activeSchedule.frequency_minutes} min · {activeSchedule.service_start}–{activeSchedule.service_end}
                  </p>
                )}

                {/* Stops */}
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-2">Stops along this route</p>
                  <div>
                    {active.schedule.stops.map(({ stop, secondsFromStart }, i) => {
                      const isFirst = i === 0;
                      const isLast = i === active.schedule.stops.length - 1;
                      const next = getNextTripArrival(active, activeTrips, stop.index, nowMs, 'forward');
                      return (
                        <div key={stop.index} className="flex items-center gap-3 py-1.5">
                          <div className="flex flex-col items-center">
                            <div
                              className="w-3 h-3 rounded-full border-2"
                              style={{
                                borderColor: isFirst ? '#22C55E' : active.color,
                                background: isFirst ? '#22C55E' : isLast ? active.color : '#FFFFFF',
                              }}
                            />
                            {!isLast && <div className="w-0.5 h-4" style={{ background: `${active.color}40` }} />}
                          </div>
                          <span className="flex-1 text-xs font-medium text-gray-800">
                            {stop.name}
                            {active.stops.length > 1 && !isLast && (
                              <span className="text-[10px] text-gray-400 font-normal"> · towards {lastStop.name}</span>
                            )}
                          </span>
                          <span className="text-[11px] text-gray-400 font-medium">
                            {isFirst ? 'Start' : `+${Math.max(1, Math.round(secondsFromStart / 60))} min`}
                            {isLast && ' • End'}
                          </span>
                          <span className="text-[11px] font-semibold w-20 text-right" style={{ color: next ? active.color : '#9CA3AF' }}>
                            {next ? `Next ${clockTime(next.atMs)}` : '—'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <p className="text-[10px] text-gray-400 text-center pt-3 mt-3 border-t border-gray-50">
                  Next times come from the provider's timetable; travel times assume {active.speedKmh} km/h with a short stop at each station
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
