import React, { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import { Marker, Tooltip } from 'react-leaflet'
import { getBusState } from '../utils/busSimulation'

const BUS_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/></svg>'

// Moves the marker itself (no React re-render) about 20 times a second
const FRAME_MS = 50

/**
 * One bus of the route, placed from its trips and the page clock.
 * - tracks:   from buildRouteTracks
 * - busTrips: that bus's trips for the day
 * - clock:    () => the time to show (ms), live or replay
 * - status:   current status, only used for the look (re-rendered a few times a second)
 */
// Buses standing at the station / an end stop get their own spot in a small ring,
// so several parked buses never sit on top of each other
const PARKED = new Set(['resting', 'depot', 'off_duty'])
function spread(s, slot, slots) {
  if (!PARKED.has(s.status) || slots <= 1) return [s.lat, s.lng]
  const angle = (slot / slots) * 2 * Math.PI - Math.PI / 2
  return [s.lat + 0.00045 * Math.sin(angle), s.lng + 0.00045 * Math.cos(angle)]
}

export default function BusMarker({ tracks, busTrips, clock, busCode, color, status, delayed, selected, onSelect, label, slot = 0, slots = 1 }) {
  const markerRef = useRef(null)
  const startPos = useMemo(() => {
    const s = getBusState(tracks, busTrips, clock())
    if (Number.isFinite(s.lat)) return spread(s, slot, slots)
    const p = tracks.forward?.path[0] || tracks.depot
    return p ? [p.lat, p.lng] : null
    // Only the first position matters; the loop below moves the marker
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracks])

  const icon = useMemo(() => {
    const parked = status === 'resting' || status === 'depot' || status === 'off_duty'
    const waiting = status === 'at_stop'
    const size = selected ? 36 : 30
    const ring = delayed ? '#F59E0B' : '#fff'
    const badge = waiting
      ? '<span style="position:absolute;right:-6px;top:-6px;width:15px;height:15px;border-radius:9999px;background:#16A34A;color:#fff;font:700 9px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px #fff;">■</span>'
      : parked
        ? '<span style="position:absolute;right:-6px;top:-6px;width:15px;height:15px;border-radius:9999px;background:#fff;color:#475569;font:700 9px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 1px #CBD5E1;">P</span>'
        : ''
    return L.divIcon({
      className: '',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:9999px;background:${color};opacity:${parked ? 0.7 : 1};border:3px ${parked ? 'dashed' : 'solid'} ${ring};box-shadow:0 2px 6px rgba(0,0,0,.35)${selected ? `,0 0 0 4px ${color}55` : ''};display:flex;align-items:center;justify-content:center;">${BUS_SVG}${badge}</div>`,
    })
  }, [color, selected, delayed, status])

  useEffect(() => {
    let frame
    let last = -Infinity
    const tick = (ts) => {
      if (ts - last >= FRAME_MS) {
        last = ts
        const s = getBusState(tracks, busTrips, clock())
        const marker = markerRef.current
        if (marker) {
          if (Number.isFinite(s.lat) && s.status !== 'idle') {
            marker.setLatLng(spread(s, slot, slots))
            marker.setOpacity(1)
          } else {
            marker.setOpacity(0)
          }
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [tracks, busTrips, clock, slot, slots])

  if (!startPos) return null
  return (
    <Marker
      ref={markerRef}
      position={startPos}
      icon={icon}
      zIndexOffset={selected ? 1000 : 500}
      eventHandlers={{ click: () => onSelect?.(busCode) }}
    >
      <Tooltip direction="top" offset={[0, -16]}>{label}</Tooltip>
    </Marker>
  )
}
