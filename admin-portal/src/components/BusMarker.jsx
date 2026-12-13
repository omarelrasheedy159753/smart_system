import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { Marker, Tooltip } from 'react-leaflet';
import { getTripState } from '../utils/busSimulation';

const BUS_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>';

// Moves the marker itself (no React re-render) about 10 times a second
const FRAME_MS = 100;

/**
 * A bus resting at an end stop between trips (does not move).
 * Paler look with a small clock badge.
 */
export function ParkedBusMarker({ stop, color, label, selected, onSelect }) {
  const icon = useMemo(() => {
    const size = selected ? 32 : 26;
    return L.divIcon({
      className: '',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:9999px;background:${color};opacity:.75;border:3px dashed #fff;box-shadow:0 1px 4px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;">${BUS_SVG}<span style="position:absolute;right:-6px;top:-6px;width:15px;height:15px;border-radius:9999px;background:#fff;color:#475569;font:700 10px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 1px #CBD5E1;">⏱</span></div>`,
    });
  }, [color, selected]);

  return (
    <Marker position={[stop.lat, stop.lng]} icon={icon} zIndexOffset={selected ? 900 : 400} eventHandlers={{ click: onSelect }}>
      <Tooltip direction="top" offset={[0, -14]}>{label}</Tooltip>
    </Marker>
  );
}

const STATION_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/></svg>';

/**
 * A bus station (depot) where buses rest between loops.
 * Shows how many buses are resting there in a small badge.
 */
export function StationMarker({ station, color, busCount = 0, children }) {
  const icon = useMemo(() => {
    const size = 32;
    const badge = busCount > 0
      ? `<span style="position:absolute;right:-8px;top:-8px;min-width:18px;height:18px;padding:0 4px;border-radius:9999px;background:#111827;color:#fff;font:700 11px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px #fff;">${busCount}</span>`
      : '';
    return L.divIcon({
      className: '',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:8px;background:${color};border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;">${STATION_SVG}${badge}</div>`,
    });
  }, [color, busCount]);

  return (
    <Marker position={[station.lat, station.lng]} icon={icon} zIndexOffset={300}>
      <Tooltip direction="top" offset={[0, -16]}>
        {station.name} · {busCount ? `${busCount} bus${busCount === 1 ? '' : 'es'} resting` : 'bus station'}
      </Tooltip>
      {children}
    </Marker>
  );
}

/**
 * One bus on its trip.
 * - track: the route (from buildTrack)
 * - trip:  { bus_code, license_plate, direction, delayed, start_at, end_at }
 * - clockOffsetMs: server time minus this device's time
 */
export default function BusMarker({ track, trip, color, selected, onSelect, clockOffsetMs = 0, label = null }) {
  const markerRef = useRef(null);
  // Real position is set on the first animation frame
  const start = track.path[0];

  const icon = useMemo(() => {
    const size = selected ? 36 : 30;
    const ring = trip.delayed ? '#F59E0B' : '#fff';
    return L.divIcon({
      className: '',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid ${ring};box-shadow:0 2px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;">${BUS_SVG}</div>`,
    });
  }, [color, selected, trip.delayed]);

  useEffect(() => {
    let frame;
    let last = -Infinity;
    const tick = (ts) => {
      if (ts - last >= FRAME_MS) {
        last = ts;
        const state = getTripState(track, trip, Date.now() + clockOffsetMs);
        const marker = markerRef.current;
        if (marker) {
          if (state) {
            marker.setLatLng([state.lat, state.lng]);
            marker.setOpacity(1);
          } else {
            marker.setOpacity(0); // trip has ended; the page removes it shortly
          }
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [track, trip, clockOffsetMs]);

  return (
    <Marker
      ref={markerRef}
      position={[start.lat, start.lng]}
      icon={icon}
      zIndexOffset={selected ? 1000 : 500}
      eventHandlers={{ click: onSelect }}
    >
      <Tooltip direction="top" offset={[0, -16]}>
        {label ?? `${trip.bus_code} · ${track.routeName}${trip.delayed ? ' · Delayed' : ''}`}
      </Tooltip>
    </Marker>
  );
}
