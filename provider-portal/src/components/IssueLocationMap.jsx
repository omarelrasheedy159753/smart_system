import L from 'leaflet'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

const PIN_ICON = L.divIcon({
  className: '',
  iconSize: [28, 38],
  iconAnchor: [14, 36],
  html: `<div style="display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))">
    <div style="width:26px;height:26px;border-radius:9999px;background:#F97316;border:3px solid #fff;display:flex;align-items:center;justify-content:center">
      <div style="width:8px;height:8px;border-radius:9999px;background:#fff"></div>
    </div>
    <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:10px solid #F97316;margin-top:-2px"></div>
  </div>`,
})

// Read-only map with a pin at the reported spot
export default function IssueLocationMap({ latitude, longitude, height = 220 }) {
  if (latitude == null || longitude == null) return null
  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 relative z-0" style={{ height }}>
      <MapContainer key={`${latitude},${longitude}`} center={[latitude, longitude]} zoom={16} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={[latitude, longitude]} icon={PIN_ICON} />
      </MapContainer>
    </div>
  )
}
