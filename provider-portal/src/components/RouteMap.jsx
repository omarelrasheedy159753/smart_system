import React, { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, Polyline, Marker, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

// New Administrative Capital
const DEFAULT_CENTER = [30.015, 31.72]

function stopIcon(number, { first, last, selected, color }) {
  const bg = first ? '#16A34A' : last ? '#DC2626' : color
  const size = selected ? 30 : 24
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font:700 11px system-ui,sans-serif;">${number}</div>`,
  })
}

// A garage-style square marker for depots
function depotIcon(color = '#0F766E') {
  return L.divIcon({
    className: '',
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    html: `<div style="width:26px;height:26px;border-radius:6px;background:${color};color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font:700 12px system-ui,sans-serif;">P</div>`,
  })
}

// A small outline dot for the paired (other-side) stop
function twinIcon(color) {
  return L.divIcon({
    className: '',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:#fff;border:2.5px solid ${color};box-shadow:0 1px 4px rgba(0,0,0,.35);"></div>`,
  })
}

// Click on the map to add a stop (edit mode)
function ClickToAdd({ onAdd }) {
  useMapEvents({ click: (e) => onAdd({ lat: e.latlng.lat, lng: e.latlng.lng }) })
  return null
}

// Fit the map to the route once per `fitKey`
function FitBounds({ positions, fitKey }) {
  const map = useMap()
  const positionsRef = useRef(positions)
  useEffect(() => { positionsRef.current = positions })
  useEffect(() => {
    const fit = () => {
      // The map may have been measured before the page finished laying out
      map.invalidateSize()
      const pts = positionsRef.current
      if (pts.length >= 2) map.fitBounds(pts, { padding: [30, 30], maxZoom: 16 })
      else if (pts.length === 1) map.setView(pts[0], 15)
    }
    fit()
    const timer = setTimeout(fit, 250)
    return () => clearTimeout(timer)
  }, [fitKey, map])
  return null
}

/**
 * Route map.
 * - points: road path [{lat,lng}]
 * - stops:  [{name, lat, lng}]
 * - editable: click to add stops, drag stops to move them
 */
export default function RouteMap({
  points = [],
  secondaryPoints = [],
  stops = [],
  twinStops = [],
  editable = false,
  onAddStop,
  onMoveStop,
  onMoveTwin,
  selectedIndex = null,
  onSelectStop,
  color = '#2563EB',
  fitKey = '',
  height = 320,
  hint = 'Click the map to add a stop · drag a stop to move it',
  extraMarkers = [],
  children = null, // extra map layers, e.g. moving buses
}) {
  const line = points.length >= 2 ? points : stops
  const positions = useMemo(() => line.map((p) => [p.lat, p.lng]), [line])
  const stopPositions = stops.map((s) => [s.lat, s.lng])

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 relative" style={{ height }}>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%', cursor: editable ? 'crosshair' : undefined }}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds
          positions={positions.length ? positions : stopPositions.length ? stopPositions : extraMarkers.map((m) => [m.lat, m.lng])}
          fitKey={fitKey}
        />
        {editable && onAddStop && <ClickToAdd onAdd={onAddStop} />}

        {positions.length >= 2 && (
          <Polyline
            positions={positions}
            pathOptions={{ color, weight: 5, opacity: 0.85, dashArray: points.length >= 2 ? undefined : '6 8' }}
          />
        )}

        {/* Line B (return direction) */}
        {secondaryPoints.length >= 2 && (
          <Polyline
            positions={secondaryPoints.map((p) => [p.lat, p.lng])}
            pathOptions={{ color: '#F59E0B', weight: 4, opacity: 0.8, dashArray: '7 7' }}
          />
        )}

        {stops.map((stop, i) => (
          <Marker
            key={`${i}-${stop.lat}-${stop.lng}`}
            position={[stop.lat, stop.lng]}
            icon={stopIcon(i + 1, { first: i === 0, last: i === stops.length - 1 && stops.length > 1, selected: selectedIndex === i, color })}
            draggable={editable}
            eventHandlers={{
              dragend: (e) => {
                const { lat, lng } = e.target.getLatLng()
                onMoveStop?.(i, { lat, lng })
              },
              click: () => onSelectStop?.(i),
            }}
          >
            <Tooltip direction="top" offset={[0, -12]}>{stop.name || `Stop ${i + 1}`}</Tooltip>
          </Marker>
        ))}
        {/* Paired stops on the other side of the road (drag to adjust) */}
        {twinStops.map((stop, i) => (
          Number.isFinite(stop.twin_lat) && Number.isFinite(stop.twin_lng) ? (
            <Marker
              key={`twin-${i}-${stop.twin_lat}-${stop.twin_lng}`}
              position={[stop.twin_lat, stop.twin_lng]}
              icon={twinIcon(color)}
              draggable={editable}
              eventHandlers={{
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng()
                  onMoveTwin?.(i, { twin_lat: lat, twin_lng: lng })
                },
              }}
            >
              <Tooltip direction="top" offset={[0, -9]}>{stop.name || `Stop ${i + 1}`} (other side)</Tooltip>
            </Marker>
          ) : null
        ))}
        {/* Other places to show, e.g. depots: [{ key, lat, lng, label, color }] */}
        {extraMarkers.map((m) => (
          <Marker key={m.key} position={[m.lat, m.lng]} icon={depotIcon(m.color)}>
            <Tooltip direction="top" offset={[0, -14]}>{m.label}</Tooltip>
          </Marker>
        ))}
        {children}
      </MapContainer>

      {editable && hint && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none bg-white/95 rounded-full px-3 py-1 shadow text-[11px] text-slate-600">
          {hint}
        </div>
      )}
    </div>
  )
}
