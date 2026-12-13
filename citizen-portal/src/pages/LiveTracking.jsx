import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bus,
  Radio,
  MapPin,
  Navigation,
  Search,
  X,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Circle,
  Polyline,
  Popup,
  useMap,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import BusMarker, { ParkedBusMarker, StationMarker } from '../components/BusMarker';
import { getRoutes, getLiveTrips } from '../api/transportationApi';
import {
  buildTrack,
  buildDepot,
  getTripState,
  getWaitingBuses,
  getStationBuses,
  findNearestStop,
  distanceMeters,
  formatEta,
  formatDistance,
  routeColor,
} from '../utils/busSimulation';
import { normalizeSearchText, searchKnownPlaces } from '../utils/knownPlaces';

// New Administrative Capital (CBD / Government District)
const NEW_CAPITAL_CENTER = [30.015, 31.72];
const ROUTE_COVERAGE_METERS = 1000; // 1 km walking threshold to consider a building served by a route

function walkingMinutes(meters) {
  return Math.max(1, Math.round(meters / 80));
}

const LIVE_REFRESH_MS = 30000;

function clockTime(nowMs, secondsAhead = 0) {
  return new Date(nowMs + secondsAhead * 1000).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

// Zoom the map to the visible routes when they change
function FitToRoutes({ tracks }) {
  const map = useMap();
  const tracksRef = useRef(tracks);
  const key = tracks.map((t) => t.routeId).join(',');

  useEffect(() => {
    tracksRef.current = tracks;
  });

  // Only refit when the set of visible routes changes, not on every keystroke
  useEffect(() => {
    // Include each route's station so it is on screen too
    const latlngs = tracksRef.current.flatMap((t) => [
      ...t.path.map((p) => [p.lat, p.lng]),
      ...(t.depot ? [[t.depot.lat, t.depot.lng]] : []),
    ]);
    if (latlngs.length) {
      map.fitBounds(latlngs, { padding: [30, 30], maxZoom: 15 });
    }
  }, [key, map]);

  return null;
}

// Focus the map on a searched building/place and its nearest bus stop
function FlyToPlace({ place, closestStop }) {
  const map = useMap();

  useEffect(() => {
    if (!place) return;
    if (closestStop && distanceMeters(place, closestStop) <= 5000) {
      map.fitBounds(
        [
          [place.lat, place.lng],
          [closestStop.lat, closestStop.lng],
        ],
        { padding: [50, 50], maxZoom: 15 }
      );
    } else {
      map.setView([place.lat, place.lng], 14);
    }
  }, [place, closestStop, map]);

  return null;
}

export default function LiveTracking() {
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState(
    () => (navigator.geolocation ? '' : 'Geolocation is not supported.')
  );
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  // "Track live" on the Routes & Stops page opens this page with ?route=<id>
  const [searchParams] = useSearchParams();
  const [routeFilter, setRouteFilter] = useState(() => searchParams.get('route') || 'all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [placeResults, setPlaceResults] = useState([]);
  const [placeSearching, setPlaceSearching] = useState(false);
  const [placeSearchError, setPlaceSearchError] = useState('');
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchBoxRef = useRef(null);

  // Load routes, path points and stops from the database
  useEffect(() => {
    let cancelled = false;
    getRoutes()
      .then((data) => { if (!cancelled) setRoutes(data); })
      .catch((err) => { if (!cancelled) setLoadError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const [live, setLive] = useState({ trips: [], clockOffsetMs: 0, loaded: false });
  const [liveError, setLiveError] = useState('');
  useEffect(() => {
    let cancelled = false;
    async function loadLive() {
      try {
        const data = await getLiveTrips();
        if (cancelled) return;
        setLive({ trips: data.trips, clockOffsetMs: Date.parse(data.server_time) - Date.now(), loaded: true });
        setLiveError('');
      } catch (err) {
        if (!cancelled) setLiveError(err.message);
      }
    }
    loadLive();
    const id = setInterval(loadLive, LIVE_REFRESH_MS);
    return () => { cancelled = true; clearInterval(id); };
  }, []);
  const nowMs = now + live.clockOffsetMs;

  useEffect(() => {
    if (!navigator.geolocation) return undefined;
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setLocationError('');
      },
      (err) => setLocationError(err.message),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  // Route geometry (buses come from the providers' trips below)
  const tracks = useMemo(
    () => routes
      .map((route, i) => {
        const track = buildTrack(route);
        return track && { ...track, color: routeColor(i), depot: buildDepot(route, track) };
      })
      .filter(Boolean),
    [routes]
  );

  const query = normalizeSearchText(search);
  const stopMatches = (stop) => !selectedPlace && query && normalizeSearchText(stop.name).includes(query);

  const knownMatches = searchKnownPlaces(search);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Build a viewbox & center around active routes to bias building/place searches to this city
  const { cityViewbox, cityCenter } = useMemo(() => {
    const pts = tracks.flatMap((t) => t.path);
    if (!pts.length) {
      return {
        cityViewbox: '31.1,30.25,31.95,29.85',
        cityCenter: { lat: NEW_CAPITAL_CENTER[0], lng: NEW_CAPITAL_CENTER[1] },
      };
    }
    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLng = Infinity;
    let maxLng = -Infinity;
    for (const p of pts) {
      if (p.lat < minLat) minLat = p.lat;
      if (p.lat > maxLat) maxLat = p.lat;
      if (p.lng < minLng) minLng = p.lng;
      if (p.lng > maxLng) maxLng = p.lng;
    }
    const pad = 0.25;
    return {
      cityViewbox: `${(minLng - pad).toFixed(4)},${(maxLat + pad).toFixed(4)},${(maxLng + pad).toFixed(4)},${(minLat - pad).toFixed(4)}`,
      cityCenter: { lat: (minLat + maxLat) / 2, lng: (minLng + maxLng) / 2 },
    };
  }, [tracks]);

  // Search buildings, landmarks, universities, and addresses in Arabic or English via Nominatim + Photon
  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed.length < 2 || (selectedPlace && trimmed === selectedPlace.name)) {
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setPlaceSearching(true);
      setPlaceSearchError('');
      try {
        const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(trimmed)}&countrycodes=eg&accept-language=ar,en&limit=5&addressdetails=1&viewbox=${cityViewbox}`;
        const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&lat=${cityCenter.lat.toFixed(4)}&lon=${cityCenter.lng.toFixed(4)}&limit=6`;

        const [nomRes, phoRes] = await Promise.allSettled([
          fetch(nominatimUrl, { signal: controller.signal }).then((r) => (r.ok ? r.json() : [])),
          fetch(photonUrl, { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)),
        ]);

        if (controller.signal.aborted) return;

        const combined = [];
        if (nomRes.status === 'fulfilled' && Array.isArray(nomRes.value)) {
          for (const item of nomRes.value) {
            combined.push({
              id: `nom-${item.place_id}`,
              name: item.name || item.display_name.split(',')[0],
              displayName: item.display_name,
              lat: Number(item.lat),
              lng: Number(item.lon),
              type: item.type || item.class || 'place',
            });
          }
        }

        if (phoRes.status === 'fulfilled' && Array.isArray(phoRes.value?.features)) {
          for (const feat of phoRes.value.features) {
            const p = feat.properties || {};
            const [lon, lat] = feat.geometry?.coordinates || [];
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
            // Keep Egyptian or nearby results so global noise doesn't crowd local searches
            const distFromCity = distanceMeters(cityCenter, { lat, lng: lon });
            if (p.countrycode && p.countrycode !== 'EG' && distFromCity > 120000) continue;
            const label = p.name || p.street || p.district || p.city;
            if (!label) continue;
            const parts = [p.street, p.locality, p.district, p.city, p.state, p.country].filter(Boolean);
            combined.push({
              id: `pho-${p.osm_type || 'N'}-${p.osm_id || label}-${lat.toFixed(4)}`,
              name: label,
              displayName: parts.length ? parts.join(', ') : label,
              lat,
              lng: lon,
              type: p.osm_value || p.type || 'place',
            });
          }
        }

        // Deduplicate results that refer to the same spot (within 250 m and same normalized name)
        const deduped = [];
        for (const item of combined) {
          const itemKey = normalizeSearchText(item.name);
          const duplicate = deduped.some(
            (d) => normalizeSearchText(d.name) === itemKey && distanceMeters(d, item) < 250
          );
          if (!duplicate) deduped.push(item);
        }

        if (nomRes.status === 'rejected' && phoRes.status === 'rejected') {
          setPlaceSearchError('Could not search online map places right now.');
        }
        setPlaceResults(deduped.slice(0, 6));
      } catch (err) {
        if (err.name !== 'AbortError') {
          setPlaceSearchError('Could not search buildings/places right now.');
          setPlaceResults([]);
        }
      } finally {
        if (!controller.signal.aborted) setPlaceSearching(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, selectedPlace, cityViewbox, cityCenter]);

  // Merge built-in bilingual directory matches with live OpenStreetMap results (deduplicated)
  const mergedPlaceResults = useMemo(() => {
    const list = [...knownMatches];
    for (const r of placeResults) {
      const rKey = normalizeSearchText(r.name);
      const duplicate = list.some(
        (k) => distanceMeters(k, r) < 350
          || (normalizeSearchText(k.name) === rKey && distanceMeters(k, r) < 1500)
          || (k.secondaryName && normalizeSearchText(k.secondaryName) === rKey && distanceMeters(k, r) < 1500)
      );
      if (!duplicate) list.push(r);
    }
    return list.slice(0, 8);
  }, [knownMatches, placeResults]);

  // Local route/stop matches for the autocomplete dropdown
  const localMatches = (() => {
    if (!query) return [];
    const matches = [];
    for (const t of tracks) {
      if (normalizeSearchText(t.routeName).includes(query)) {
        matches.push({ kind: 'route', track: t });
      }
      for (const s of t.stops) {
        if (normalizeSearchText(s.name).includes(query)) {
          matches.push({ kind: 'stop', track: t, stop: s });
        }
      }
    }
    return matches.slice(0, 5);
  })();

  // Check every route to see if it serves the selected building/place
  const placeCoverage = useMemo(() => {
    if (!selectedPlace || !tracks.length) return null;
    const perRoute = tracks
      .map((track) => {
        let bestStop = null;
        let bestDist = Infinity;
        for (const stop of track.stops) {
          const d = distanceMeters(selectedPlace, stop);
          if (d < bestDist) {
            bestDist = d;
            bestStop = stop;
          }
        }
        return bestStop ? { track, stop: bestStop, distance: bestDist } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.distance - b.distance);

    const nearbyRoutes = perRoute.filter((r) => r.distance <= ROUTE_COVERAGE_METERS);
    const closest = perRoute[0] || null;
    return {
      hasRoute: nearbyRoutes.length > 0,
      nearbyRoutes,
      closest,
    };
  }, [selectedPlace, tracks]);

  function handleSelectPlace(place) {
    setSelectedPlace(place);
    setSearch(place.name);
    setDropdownOpen(false);
    setRouteFilter('all');
    // Auto-select the closest route if one exists
    if (tracks.length) {
      const nearestToPlace = findNearestStop(tracks, place);
      if (nearestToPlace) {
        setSelectedId(nearestToPlace.track.routeId);
      }
    }
  }

  function handleClearSearch() {
    setSearch('');
    setSelectedPlace(null);
    setPlaceResults([]);
    setPlaceSearchError('');
    setDropdownOpen(false);
  }

  function handleSearchKeyDown(e) {
    if (e.key === 'Enter' && mergedPlaceResults.length > 0 && !localMatches.length) {
      e.preventDefault();
      handleSelectPlace(mergedPlaceResults[0]);
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  }

  // Ignore a ?route= that does not match any route
  const activeFilter = tracks.some((t) => String(t.routeId) === routeFilter) ? routeFilter : 'all';

  const visibleTracks = tracks.filter((t) => (
    (activeFilter === 'all' || t.routeId === Number(activeFilter))
    && (selectedPlace
      || !query
      || normalizeSearchText(t.routeName).includes(query)
      || t.stops.some((s) => normalizeSearchText(s.name).includes(query)))
  ));

  // Depot drives carry no passengers, so only passenger trips drive the sim
  const passengerTrips = live.trips.filter((trip) => (trip.trip_type || 'passenger') === 'passenger');
  // Depot drives currently on the road (shown greyed out, "Not in service")
  const depotTrips = live.trips.filter((trip) => {
    if ((trip.trip_type || 'passenger') === 'passenger') return false;
    return Date.parse(trip.start_at) <= nowMs && nowMs < Date.parse(trip.end_at);
  });

  // Buses at an end stop or resting at the station before their next trip (all routes)
  const trackById = new Map(tracks.map((t) => [t.routeId, t]));
  const allWaitingBuses = getWaitingBuses(trackById, live.trips, nowMs);
  // Every bus at a station right now (resting before its next loop, or parked): one icon each
  const allStationBuses = getStationBuses(trackById, routes, live.trips, nowMs);
  const allAtStationCount = allWaitingBuses.filter((w) => w.atDepot).length;
  const allAtStopCount = allWaitingBuses.length - allAtStationCount;

  // Chosen route, or else a route that has a bus driving (or waiting) right now
  const hasRunningBus = (t) => passengerTrips.some((trip) => trip.route_id === t.routeId
    && Date.parse(trip.start_at) <= nowMs && nowMs < Date.parse(trip.end_at));
  const hasWaitingBus = (t) => allWaitingBuses.some((w) => w.track.routeId === t.routeId);
  const selectedTrack = visibleTracks.find((t) => t.routeId === selectedId)
    || visibleTracks.find(hasRunningBus)
    || visibleTracks.find(hasWaitingBus)
    || visibleTracks[0]
    || null;
  const nearest = location && visibleTracks.length ? findNearestStop(visibleTracks, location) : null;
  const routesWithoutPath = routes.length - tracks.length;

  // Buses on a trip right now, on the routes shown
  const visibleIds = new Set(visibleTracks.map((t) => t.routeId));
  const runningBuses = passengerTrips
    .filter((trip) => visibleIds.has(trip.route_id))
    .map((trip) => {
      const track = trackById.get(trip.route_id);
      const state = track ? getTripState(track, trip, nowMs) : null;
      return state ? { trip, track, state } : null;
    })
    .filter(Boolean);
  const allRunningCount = passengerTrips.filter((trip) => {
    const s = Date.parse(trip.start_at);
    return trackById.has(trip.route_id) && s <= nowMs && nowMs < Date.parse(trip.end_at);
  }).length;
  const waitingBuses = allWaitingBuses.filter((w) => visibleIds.has(w.track.routeId));
  const stationBuses = allStationBuses.filter((b) => visibleIds.has(b.track.routeId));
  const routeWaiting = selectedTrack ? waitingBuses.filter((w) => w.track.routeId === selectedTrack.routeId) : [];

  // Buses driving to or from the station right now (no passengers)
  const stationDrives = depotTrips
    .filter((trip) => visibleIds.has(trip.route_id))
    .map((trip) => {
      const track = trackById.get(trip.route_id);
      const leg = trip.trip_type === 'depot_out' ? track?.depot?.outTrack : track?.depot?.inTrack;
      // Station legs are drawn start -> end, whatever direction the trip row has
      return leg ? { trip: { ...trip, direction: 'forward' }, track, leg } : null;
    })
    .filter(Boolean);

  // Stations of the routes shown (one per depot), with the buses there or heading there
  const stations = [];
  for (const t of visibleTracks) {
    if (!t.depot) continue;
    let s = stations.find((x) => x.depotId === t.depot.depotId);
    if (!s) {
      s = { ...t.depot, color: t.color, routes: [], resting: [], arriving: [], leaving: [] };
      stations.push(s);
    }
    s.routes.push(t.routeName);
    s.resting.push(...waitingBuses.filter((w) => w.atDepot && w.track.routeId === t.routeId));
    for (const d of stationDrives.filter((x) => x.track.routeId === t.routeId)) {
      (d.trip.trip_type === 'depot_in' ? s.arriving : s.leaving).push(d);
    }
  }
  const selectedStation = selectedTrack?.depot
    ? stations.find((s) => s.depotId === selectedTrack.depot.depotId) ?? null
    : null;

  // The selected route's buses; the chosen one (or the first) fills the side panel
  const routeBuses = selectedTrack ? runningBuses.filter((b) => b.track.routeId === selectedTrack.routeId) : [];
  const selectedBus = routeBuses.find((b) => b.trip.round_id === selectedTripId) || routeBuses[0] || null;
  const selectedState = selectedBus?.state ?? null;
  const nextTrip = selectedTrack
    ? passengerTrips
      .filter((trip) => trip.route_id === selectedTrack.routeId && Date.parse(trip.start_at) > nowMs)
      .sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at))[0] ?? null
    : null;

  function selectBus(bus) {
    setSelectedId(bus.track.routeId);
    setSelectedTripId(bus.trip.round_id);
  }

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">
          Your city, in motion.
        </h1>

        <div className="flex items-center gap-2 text-xs font-medium">
          <span className={`w-2 h-2 rounded-full ${allRunningCount ? 'bg-green-500' : allWaitingBuses.length ? 'bg-sky-500' : 'bg-amber-500'}`} />
          <span className="text-gray-600">
            {loading || !live.loaded
              ? 'Loading buses...'
              : `${allRunningCount} driving · ${allAtStopCount} waiting${allAtStationCount ? ` · ${allAtStationCount} at station` : ''}${depotTrips.length ? ` · ${depotTrips.length} to/from station` : ''}`}
          </span>
        </div>
      </div>

      {/* Search and route filter */}
      <div className="flex flex-wrap gap-3">
        <div ref={searchBoxRef} className="relative flex-1 min-w-60">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            dir="auto"
            value={search}
            onFocus={() => { if (search.trim().length >= 2) setDropdownOpen(true); }}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              if (selectedPlace && val !== selectedPlace.name) {
                setSelectedPlace(null);
              }
              if (val.trim().length < 2) {
                setPlaceResults([]);
                setPlaceSearching(false);
                setPlaceSearchError('');
              }
              setDropdownOpen(val.trim().length >= 2);
            }}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search route, stop, university, or building (AR / EN)..."
            className="w-full border border-gray-200 rounded-lg pl-9 pr-9 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          {search && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={15} />
            </button>
          )}

          {/* Autocomplete dropdown for routes, stops, and buildings/places */}
          {dropdownOpen && search.trim().length >= 2 && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg z-[1100] max-h-80 overflow-y-auto divide-y divide-gray-100">
              {localMatches.length > 0 && (
                <div className="p-1.5">
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                    Routes &amp; Stops
                  </p>
                  {localMatches.map((m, idx) => (
                    <button
                      key={`local-${m.kind}-${m.track.routeId}-${m.stop?.index ?? idx}`}
                      type="button"
                      onClick={() => {
                        setSelectedPlace(null);
                        setSelectedId(m.track.routeId);
                        setSearch(m.kind === 'stop' ? m.stop.name : m.track.routeName);
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-gray-50"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ background: m.track.color }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-gray-800 truncate">
                          {m.kind === 'stop' ? m.stop.name : m.track.routeName}
                        </p>
                        <p className="text-[11px] text-gray-400 truncate">
                          {m.kind === 'stop' ? `Stop on ${m.track.routeName}` : `${m.track.stops.length} stops`}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="p-1.5">
                <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Building2 size={11} />
                  Buildings, Universities &amp; Places (Check route coverage)
                </p>

                {mergedPlaceResults.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => handleSelectPlace(place)}
                    className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-blue-50/60 transition-colors"
                  >
                    <Building2 size={15} className="text-blue-500 flex-shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-semibold text-gray-800 truncate">{place.name}</p>
                        {place.type && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 flex-shrink-0 capitalize">
                            {place.type}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 truncate">{place.displayName}</p>
                    </div>
                  </button>
                ))}

                {placeSearching && (
                  <div className="flex items-center gap-2 px-2.5 py-2 text-xs text-gray-500">
                    <Loader2 size={14} className="animate-spin text-blue-500" />
                    Searching more map places...
                  </div>
                )}

                {!placeSearching && placeSearchError && mergedPlaceResults.length === 0 && (
                  <p className="px-2.5 py-2 text-xs text-red-500">{placeSearchError}</p>
                )}

                {!placeSearching && !placeSearchError && mergedPlaceResults.length === 0 && (
                  <p className="px-2.5 py-2 text-xs text-gray-400">
                    No building, university, or place found for "{search.trim()}".
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <select
          value={activeFilter}
          onChange={(e) => setRouteFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-white"
        >
          <option value="all">All routes</option>
          {tracks.map((t) => (
            <option key={t.routeId} value={t.routeId}>{t.routeName}</option>
          ))}
        </select>
      </div>

      {/* Building / place route coverage banner */}
      {selectedPlace && placeCoverage && (
        <div
          className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${placeCoverage.hasRoute
            ? 'bg-green-50 border-green-200'
            : 'bg-amber-50 border-amber-200'
            }`}
        >
          <div className="flex items-start gap-2.5">
            {placeCoverage.hasRoute ? (
              <CheckCircle2 size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <p className={`text-xs font-bold ${placeCoverage.hasRoute ? 'text-green-900' : 'text-amber-900'}`}>
                {placeCoverage.hasRoute
                  ? `Route available near "${selectedPlace.name}"`
                  : `No direct bus route within ${formatDistance(ROUTE_COVERAGE_METERS)} of "${selectedPlace.name}"`}
              </p>

              {placeCoverage.hasRoute ? (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {placeCoverage.nearbyRoutes.map(({ track, stop, distance }) => (
                    <button
                      key={track.routeId}
                      type="button"
                      onClick={() => setSelectedId(track.routeId)}
                      className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border transition-colors ${selectedTrack?.routeId === track.routeId
                        ? 'bg-white border-green-500 text-green-900 shadow-xs'
                        : 'bg-white/80 border-green-200 text-green-800 hover:bg-white'
                        }`}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ background: track.color }} />
                      <span>{track.routeName}</span>
                      <span className="text-green-600">
                        · {stop.name} ({formatDistance(distance)}, ~{walkingMinutes(distance)} min walk)
                      </span>
                    </button>
                  ))}
                </div>
              ) : placeCoverage.closest ? (
                <p className="text-xs text-amber-800">
                  Nearest stop is <strong>{placeCoverage.closest.stop.name}</strong> on{' '}
                  <strong>{placeCoverage.closest.track.routeName}</strong> ({formatDistance(placeCoverage.closest.distance)} away).
                </p>
              ) : (
                <p className="text-xs text-amber-800">No active bus routes available to compare.</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClearSearch}
            className="self-start sm:self-center text-xs font-medium text-gray-600 hover:text-gray-900 bg-white/80 hover:bg-white border border-gray-200 rounded-lg px-2.5 py-1 flex items-center gap-1 flex-shrink-0"
          >
            <X size={13} /> Clear
          </button>
        </div>
      )}

      {loadError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
          Could not load routes: {loadError}
        </div>
      )}

      {liveError && !loadError && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
          Could not update live buses: {liveError}. Retrying shortly.
        </div>
      )}

      {routesWithoutPath > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
          {routesWithoutPath} route{routesWithoutPath === 1 ? ' has' : 's have'} no path points or stops yet, so no bus is shown for {routesWithoutPath === 1 ? 'it' : 'them'}.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">

        {/* Map */}
        <div className="lg:col-span-3">
          <div className="relative bg-white rounded-xl shadow-sm overflow-hidden" style={{ height: 480 }}>
            <MapContainer
              center={NEW_CAPITAL_CENTER}
              zoom={12}
              scrollWheelZoom={true}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <FitToRoutes tracks={visibleTracks} />
              <FlyToPlace place={selectedPlace} closestStop={placeCoverage?.closest?.stop} />

              {/* Searched building / place marker & coverage radius */}
              {selectedPlace && (
                <>
                  <Circle
                    center={[selectedPlace.lat, selectedPlace.lng]}
                    radius={ROUTE_COVERAGE_METERS}
                    pathOptions={{
                      color: placeCoverage?.hasRoute ? '#16A34A' : '#D97706',
                      fillColor: placeCoverage?.hasRoute ? '#22C55E' : '#F59E0B',
                      fillOpacity: 0.08,
                      weight: 1.5,
                      dashArray: '6 6',
                    }}
                  />
                  {placeCoverage?.closest && (
                    <Polyline
                      positions={[
                        [selectedPlace.lat, selectedPlace.lng],
                        [placeCoverage.closest.stop.lat, placeCoverage.closest.stop.lng],
                      ]}
                      pathOptions={{
                        color: placeCoverage.hasRoute ? '#16A34A' : '#D97706',
                        weight: 2.5,
                        dashArray: '5 6',
                        opacity: 0.85,
                      }}
                    />
                  )}
                  <CircleMarker
                    center={[selectedPlace.lat, selectedPlace.lng]}
                    radius={9}
                    pathOptions={{
                      color: '#FFFFFF',
                      fillColor: placeCoverage?.hasRoute ? '#16A34A' : '#D97706',
                      fillOpacity: 1,
                      weight: 3,
                    }}
                  >
                    <Popup>
                      <strong>{selectedPlace.name}</strong>
                      <p className="text-xs mt-1">
                        {placeCoverage?.hasRoute
                          ? `Served by ${placeCoverage.nearbyRoutes.map((r) => r.track.routeName).join(', ')}`
                          : 'No bus route within 1 km'}
                      </p>
                    </Popup>
                  </CircleMarker>
                </>
              )}

              {/* Route lines */}
              {visibleTracks.map((t) => (
                <Polyline
                  key={`line-${t.routeId}`}
                  positions={t.path.map((p) => [p.lat, p.lng])}
                  pathOptions={{
                    color: t.color,
                    weight: selectedTrack?.routeId === t.routeId ? 6 : 4,
                    opacity: selectedTrack?.routeId === t.routeId ? 0.9 : 0.55,
                  }}
                  eventHandlers={{ click: () => setSelectedId(t.routeId) }}
                />
              ))}

              {/* Drives between the station and the route (no passengers) */}
              {visibleTracks.filter((t) => t.depot).flatMap((t) => [t.depot.outTrack, t.depot.inTrack]
                .filter(Boolean)
                .map((leg, k) => (
                  <Polyline
                    key={`station-leg-${t.routeId}-${k}`}
                    positions={leg.path.map((p) => [p.lat, p.lng])}
                    pathOptions={{ color: t.color, weight: 3, opacity: 0.45, dashArray: '6 8' }}
                  />
                )))}

              {/* Stations: where the buses rest between loops */}
              {stations.map((s) => (
                <StationMarker
                  key={`station-${s.depotId}`}
                  station={s}
                  color={s.color}
                  busCount={stationBuses.filter((b) => b.depot.depotId === s.depotId).length}
                >
                  <Popup>
                    <strong>{s.name}</strong>
                    <p className="text-xs">Bus station · {s.routes.join(', ')}</p>
                    {s.resting.length > 0 ? (
                      <ul className="text-xs mt-1">
                        {s.resting.map((w) => (
                          <li key={`pop-${w.trip.bus_code}`}>
                            {w.trip.bus_code} resting · leaves {clockTime(w.departsAtMs)}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs mt-1">No buses resting here right now.</p>
                    )}
                    {s.arriving.map((d) => (
                      <p key={`arr-${d.trip.round_id}`} className="text-xs">{d.trip.bus_code} on its way in</p>
                    ))}
                  </Popup>
                </StationMarker>
              ))}

              {/* Each bus at its station (resting or parked), drawn around the station */}
              {stationBuses.map((b) => (
                <ParkedBusMarker
                  key={`station-bus-${b.busCode}`}
                  stop={b}
                  color={b.track.color}
                  label={b.departsAtMs != null
                    ? `${b.busCode} · at ${b.depot.name} · leaves ${clockTime(b.departsAtMs)} (in ${Math.max(1, Math.round((b.departsAtMs - nowMs) / 60000))} min)`
                    : `${b.busCode} · parked at ${b.depot.name} · no trip in the next few hours`}
                  selected={false}
                  onSelect={() => setSelectedId(b.track.routeId)}
                />
              ))}

              {/* Stops */}
              {visibleTracks.flatMap((t) => t.stops.map((stop) => (
                <CircleMarker
                  key={`stop-${t.routeId}-${stop.index}`}
                  center={[stop.lat, stop.lng]}
                  radius={stopMatches(stop) ? 8 : 5}
                  pathOptions={{
                    color: t.color,
                    fillColor: stopMatches(stop) ? t.color : '#FFFFFF',
                    fillOpacity: 1,
                    weight: 2,
                  }}
                >
                  <Popup>
                    <strong>{stop.name}</strong>
                    <p>{t.routeName}</p>
                  </Popup>
                </CircleMarker>
              )))}

              {/* Buses on their trips (positions simulated from the timetable) */}
              {runningBuses.map((bus) => (
                <BusMarker
                  key={`bus-${bus.trip.round_id}`}
                  track={bus.track}
                  trip={bus.trip}
                  color={bus.track.color}
                  clockOffsetMs={live.clockOffsetMs}
                  selected={selectedBus?.trip.round_id === bus.trip.round_id}
                  onSelect={() => selectBus(bus)}
                />
              ))}

              {/* Buses driving to / from the station */}
              {stationDrives.map((d) => (
                <BusMarker
                  key={`station-bus-${d.trip.round_id}`}
                  track={d.leg}
                  trip={d.trip}
                  color="#9CA3AF"
                  clockOffsetMs={live.clockOffsetMs}
                  selected={false}
                  label={`${d.trip.bus_code} · ${d.trip.trip_type === 'depot_in' ? `going to ${d.track.depot.name}` : `${d.track.depot.name} → ${d.track.stops[0].name}`} · not in service`}
                  onSelect={() => setSelectedId(d.track.routeId)}
                />
              ))}

              {/* Buses waiting at an end stop for their next trip (station buses are on the station marker) */}
              {waitingBuses.filter((w) => !w.atDepot).map((w) => (
                <ParkedBusMarker
                  key={`wait-${w.trip.bus_code}`}
                  stop={w.stop}
                  color={w.track.color}
                  label={`${w.trip.bus_code} · waiting at ${w.stop.name} · leaves ${clockTime(w.departsAtMs)}`}
                  selected={false}
                  onSelect={() => setSelectedId(w.track.routeId)}
                />
              ))}

              {/* User location */}
              {location && (
                <>
                  <Circle
                    center={[location.lat, location.lng]}
                    radius={location.accuracy}
                    pathOptions={{ color: '#2563EB', fillColor: '#60A5FA', fillOpacity: 0.08, weight: 1 }}
                  />
                  <CircleMarker
                    center={[location.lat, location.lng]}
                    radius={8}
                    pathOptions={{ color: '#FFFFFF', fillColor: '#111827', fillOpacity: 1, weight: 3 }}
                  >
                    <Popup><strong>You are here</strong></Popup>
                  </CircleMarker>
                </>
              )}
            </MapContainer>

            {/* Location indicator */}
            <div className="absolute bottom-5 left-4 z-[1000] pointer-events-none bg-white/95 rounded-lg px-3 py-2 shadow-md border border-gray-100">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-gray-700" />
                <div>
                  <p className="text-xs font-semibold text-gray-800">Your location</p>
                  <p className="text-[10px] text-gray-500">
                    {locationError
                      ? 'Location unavailable'
                      : location
                        ? `Accuracy: ±${Math.round(location.accuracy)} m`
                        : 'Waiting for location...'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Nearest stop */}
          {nearest && (
            <div className="mt-3 bg-white border border-gray-100 rounded-xl shadow-sm p-3 flex items-center gap-3">
              <Navigation size={16} className="text-blue-500 flex-shrink-0" />
              <p className="text-xs text-gray-700">
                Nearest stop to you: <span className="font-semibold">{nearest.stop.name}</span>
                {' '}({nearest.track.routeName}) · {formatDistance(nearest.distance)} away
              </p>
            </div>
          )}
        </div>

        {/* Side panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 space-y-4">
            {loading && <p className="text-sm text-gray-500">Loading routes...</p>}

            {!loading && !selectedTrack && (
              <p className="text-sm text-gray-500">
                {tracks.length ? 'No route or stop matches your search.' : 'No routes yet.'}
              </p>
            )}

            {selectedTrack && !selectedState && (
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ background: selectedTrack.color }} />
                  {selectedTrack.routeName}
                </h3>
                <p className="text-xs text-gray-500">
                  {selectedTrack.depot
                    ? `${selectedTrack.stops[0].name} → ${selectedTrack.stops.at(-1).name} · loops via ${selectedTrack.depot.name}`
                    : `${selectedTrack.stops[0].name} ⇄ ${selectedTrack.stops.at(-1).name}`}
                </p>
                {routeWaiting.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-gray-800">Buses waiting to leave</p>
                    {routeWaiting.map((w) => (
                      <div key={w.trip.bus_code} className="rounded-xl border border-gray-100 bg-gray-50 p-3 flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full flex items-center justify-center text-white opacity-75 flex-shrink-0" style={{ background: selectedTrack.color }}>
                          {w.atDepot ? <Building2 size={15} /> : <Bus size={15} />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-800">
                            {w.trip.bus_code} · {w.atDepot ? `resting at ${w.depot.name}` : `waiting at ${w.stop.name}`}
                          </p>
                          <p className="text-[11px] text-gray-500">
                            {w.atDepot ? (
                              <>
                                Leaves the station {clockTime(w.departsAtMs)} (in {Math.max(1, Math.round((w.departsAtMs - nowMs) / 60000))} min)
                                {w.serviceStartMs ? ` · picks up at ${w.stop.name} ${clockTime(w.serviceStartMs)}` : ''}
                              </>
                            ) : (
                              <>
                                Leaves {clockTime(w.departsAtMs)} (in {Math.max(1, Math.round((w.departsAtMs - nowMs) / 60000))} min) toward{' '}
                                {w.trip.direction === 'backward' ? selectedTrack.stops[0].name : selectedTrack.stops.at(-1).name}
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl bg-gray-50 border border-gray-100 p-3">
                    <p className="text-sm font-semibold text-gray-800">No buses running right now</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {nextTrip
                        ? `Next bus at ${clockTime(Date.parse(nextTrip.start_at))} (${nextTrip.bus_code}) from ${nextTrip.direction === 'backward' ? selectedTrack.stops.at(-1).name : selectedTrack.stops[0].name}.`
                        : routes.find((r) => r.route_id === selectedTrack.routeId)?.schedule
                          ? 'No more buses in the next few hours.'
                          : 'No buses are scheduled on this route yet.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {selectedTrack && selectedState && (
              <>
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ background: selectedTrack.color }} />
                      {selectedTrack.routeName}
                    </h3>
                    {selectedBus.trip.delayed ? (
                      <span className="text-xs text-amber-700 bg-amber-50 rounded-full px-2.5 py-0.5">Delayed</span>
                    ) : (
                      <span className="text-xs text-blue-600 bg-blue-50 rounded-full px-2.5 py-0.5">On route</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {selectedState.from.name} → {selectedState.to.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Bus {selectedBus.trip.bus_code} • {selectedBus.trip.license_plate}
                    {selectedBus.trip.capacity ? ` • ${selectedBus.trip.capacity} seats` : ''}
                  </p>
                  {routeBuses.length > 1 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {routeBuses.map((b) => (
                        <button
                          key={b.trip.round_id}
                          type="button"
                          onClick={() => selectBus(b)}
                          className={`text-[11px] font-semibold rounded-full px-2 py-0.5 border ${b === selectedBus ? 'text-white border-transparent' : 'text-gray-600 border-gray-200 bg-white'}`}
                          style={b === selectedBus ? { background: selectedTrack.color } : undefined}
                        >
                          {b.trip.bus_code}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status card */}
                <div className="rounded-xl p-3 flex items-center justify-between" style={{ background: selectedTrack.color }}>
                  <div>
                    {selectedState.atStop ? (
                      <>
                        <p className="text-white/80 text-[10px] uppercase">At stop</p>
                        <p className="text-white font-bold text-sm">{selectedState.atStop.name}</p>
                        <p className="text-white/80 text-xs">
                          Departs in {Math.max(1, Math.round(selectedState.departsInSeconds))} s
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-white/80 text-[10px] uppercase">Next stop</p>
                        <p className="text-white font-bold text-sm">{selectedState.nextStop?.name}</p>
                        <p className="text-white/80 text-xs">
                          {formatEta(selectedState.nextStopEtaSeconds)}
                          {selectedState.nextStopEtaSeconds >= 45 ? ' away' : ''}
                        </p>
                      </>
                    )}
                  </div>
                  <Bus size={24} className="text-white/70" />
                </div>

                {/* Upcoming stops */}
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-2">Upcoming stops</p>
                  <div className="space-y-1">
                    {selectedState.upcoming.map(({ stop, etaSeconds }, index) => (
                      <div key={stop.index} className="flex items-center gap-2.5 py-1.5">
                        <Radio size={14} className={index === 0 ? 'text-blue-500' : 'text-gray-300'} />
                        <span className={`flex-1 text-xs ${index === 0 ? 'font-semibold text-blue-600' : 'text-gray-700'}`}>
                          {stop.name}
                        </span>
                        <span className="text-[11px] text-gray-500">{formatEta(etaSeconds)}</span>
                        <span className="text-[11px] text-gray-400 w-16 text-right">{clockTime(nowMs, etaSeconds)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[10px] text-gray-400 text-center pt-1 border-t">
                  Bus positions are simulated from the timetable · {new Date(nowMs).toLocaleTimeString()}
                </p>
              </>
            )}
          </div>

          {/* The route's station: who is resting there and who is on the way */}
          {selectedStation && (
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg flex items-center justify-center text-white flex-shrink-0" style={{ background: selectedStation.color }}>
                  <Building2 size={14} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800">{selectedStation.name}</p>
                  <p className="text-[11px] text-gray-500">
                    Bus station · buses rest {selectedStation.restMinutes || 4} min here after {selectedTrack.stops.at(-1).name}
                  </p>
                </div>
              </div>
              {selectedStation.resting.length + selectedStation.arriving.length + selectedStation.leaving.length === 0 ? (
                <p className="text-xs text-gray-400">No buses at the station right now.</p>
              ) : (
                <div className="space-y-1">
                  {selectedStation.resting.map((w) => (
                    <div key={`st-rest-${w.trip.bus_code}`} className="flex items-center gap-2.5 py-1">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: selectedStation.color }} />
                      <span className="text-xs font-semibold text-gray-800 w-16 truncate">{w.trip.bus_code}</span>
                      <span className="flex-1 text-xs text-gray-500 truncate">Resting at the station</span>
                      <span className="text-[11px] text-gray-400">Leaves {clockTime(w.departsAtMs)}</span>
                    </div>
                  ))}
                  {selectedStation.arriving.map((d) => (
                    <div key={`st-in-${d.trip.round_id}`} className="flex items-center gap-2.5 py-1">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-gray-400" />
                      <span className="text-xs font-semibold text-gray-600 w-16 truncate">{d.trip.bus_code}</span>
                      <span className="flex-1 text-xs text-gray-500 truncate">Driving to the station</span>
                      <span className="text-[11px] text-gray-400">Arrives {clockTime(Date.parse(d.trip.end_at))}</span>
                    </div>
                  ))}
                  {selectedStation.leaving.map((d) => (
                    <div key={`st-out-${d.trip.round_id}`} className="flex items-center gap-2.5 py-1">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-gray-400" />
                      <span className="text-xs font-semibold text-gray-600 w-16 truncate">{d.trip.bus_code}</span>
                      <span className="flex-1 text-xs text-gray-500 truncate">Station → {d.track.stops[0].name}</span>
                      <span className="text-[11px] text-gray-400">At stop {clockTime(Date.parse(d.trip.end_at))}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* All buses driving, waiting, or driving to/from a depot */}
          {(runningBuses.length > 0 || waitingBuses.length > 0 || depotTrips.length > 0) && (
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <p className="text-xs font-semibold text-gray-700 mb-2">
                Buses on the map ({runningBuses.length} driving · {waitingBuses.length} waiting)
              </p>
              <div className="space-y-1 max-h-72 overflow-y-auto">
                {runningBuses.map((bus) => {
                  const { state, trip, track } = bus;
                  const active = selectedBus?.trip.round_id === trip.round_id;
                  return (
                    <button
                      key={trip.round_id}
                      type="button"
                      onClick={() => selectBus(bus)}
                      className={`w-full flex items-center gap-2.5 rounded-lg px-2 py-2 text-left ${active ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: track.color }} />
                      <span className="text-xs font-semibold text-gray-800 w-16 truncate">{trip.bus_code}</span>
                      <span className="text-[11px] text-gray-400 w-16 truncate">{track.routeName}</span>
                      <span className="flex-1 text-xs text-gray-500 truncate">
                        {state.atStop ? `At ${state.atStop.name}` : `→ ${state.nextStop?.name}`}
                      </span>
                      <span className={`text-[11px] ${trip.delayed ? 'text-amber-600' : 'text-gray-400'}`}>
                        {trip.delayed ? 'Delayed' : state.atStop ? 'Stopped' : formatEta(state.nextStopEtaSeconds)}
                      </span>
                    </button>
                  );
                })}
                {waitingBuses.map((w) => (
                  <button
                    key={`wait-${w.trip.bus_code}`}
                    type="button"
                    onClick={() => setSelectedId(w.track.routeId)}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-gray-50"
                  >
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 opacity-60" style={{ background: w.track.color }} />
                    <span className="text-xs font-semibold text-gray-500 w-16 truncate">{w.trip.bus_code}</span>
                    <span className="text-[11px] text-gray-400 w-16 truncate">{w.track.routeName}</span>
                    <span className="flex-1 text-xs text-gray-400 truncate">
                      {w.atDepot ? `At ${w.depot.name} (station)` : `Waiting at ${w.stop.name}`}
                    </span>
                    <span className="text-[11px] text-gray-400">Leaves {clockTime(w.departsAtMs)}</span>
                  </button>
                ))}
                {depotTrips.filter((t) => visibleIds.has(t.route_id)).map((trip) => {
                  const track = trackById.get(trip.route_id);
                  return (
                    <div
                      key={`depot-${trip.round_id}`}
                      className="w-full flex items-center gap-2.5 rounded-lg px-2 py-2 opacity-60"
                    >
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 bg-gray-300" />
                      <span className="text-xs font-semibold text-gray-500 w-16 truncate">{trip.bus_code}</span>
                      <span className="text-[11px] text-gray-400 w-16 truncate">{track?.routeName}</span>
                      <span className="flex-1 text-xs text-gray-400 truncate">
                        {trip.trip_type === 'depot_out'
                          ? `${track?.depot?.name ?? 'Station'} → ${track?.stops[0]?.name ?? 'first stop'}`
                          : `Going to ${track?.depot?.name ?? 'the station'}`}
                      </span>
                      <span className="text-[11px] text-gray-400">Not in service</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
