// Small read-only OpenStreetMap view with a marker at the reported spot
export default function IssueLocationMap({ latitude, longitude, height = 200 }) {
  if (latitude == null || longitude == null) return null
  const lat = Number(latitude)
  const lng = Number(longitude)
  const d = 0.004
  const bbox = [lng - d, lat - d, lng + d, lat + d].map((n) => n.toFixed(6)).join(',')
  return (
    <iframe
      title="Issue location"
      src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`}
      className="w-full rounded-xl border border-slate-200"
      style={{ height }}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  )
}
