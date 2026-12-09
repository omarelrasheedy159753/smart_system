import { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import { LocateFixed } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// New Administrative Capital (CBD / Government District)
const NEW_CAPITAL_CENTER = [30.015, 31.72];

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
});

// Click anywhere on the map to move the pin there
function ClickToPin({ onPick }) {
  useMapEvents({
    click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }),
  });
  return null;
}

// Pan to a spot chosen outside the map (e.g. "my location").
// `target` is a new object each time, so the same spot can be flown to twice.
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo([target.lat, target.lng], Math.max(map.getZoom(), 16), { duration: 0.8 });
    }
  }, [target, map]);
  return null;
}

/**
 * Map where the user pins a location.
 * - click the map or drag the pin to choose a spot
 * - "Use my current location" moves the pin to the device location
 * Calls onChange({ lat, lng }) whenever the pin moves.
 */
export default function LocationPicker({ value, onChange, height = 240 }) {
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState('');
  const [flyTarget, setFlyTarget] = useState(null);

  const markerHandlers = useMemo(() => ({
    dragend: (e) => {
      const { lat, lng } = e.target.getLatLng();
      onChange({ lat, lng });
    },
  }), [onChange]);

  function locateMe() {
    if (!navigator.geolocation) {
      setLocateError('Your browser cannot share its location.');
      return;
    }
    setLocating(true);
    setLocateError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const spot = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onChange(spot);
        setFlyTarget({ ...spot });
      },
      (err) => {
        setLocating(false);
        setLocateError(err.code === err.PERMISSION_DENIED
          ? 'Location permission was denied. Pin the spot on the map instead.'
          : 'Could not get your location. Pin the spot on the map instead.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative rounded-xl overflow-hidden border border-gray-100" style={{ height }}>
        <MapContainer
          center={value ? [value.lat, value.lng] : NEW_CAPITAL_CENTER}
          zoom={value ? 16 : 13}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', cursor: 'crosshair' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickToPin onPick={onChange} />
          <FlyTo target={flyTarget} />
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              icon={PIN_ICON}
              draggable={true}
              eventHandlers={markerHandlers}
            />
          )}
        </MapContainer>

        {!value && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none bg-white/95 rounded-full px-3 py-1 shadow text-[11px] text-gray-600">
            Click the map to drop a pin
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={locateMe}
        disabled={locating}
        className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:underline disabled:text-gray-400 disabled:no-underline"
      >
        <LocateFixed size={13} />
        {locating ? 'Finding your location...' : 'Use my current location'}
      </button>

      {locateError && <p className="text-[11px] text-red-600">{locateError}</p>}
    </div>
  );
}
