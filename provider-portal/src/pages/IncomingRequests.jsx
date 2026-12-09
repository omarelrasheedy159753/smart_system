import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, RefreshCw, Search } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import { useBookings } from '../hooks/useBookings'
import { BOOKING_STATUSES, formatAppointment } from '../utils/bookingFormat'

const TABS = { all: 'All requests', pending: 'New', confirmed: 'Confirmed', in_progress: 'In progress', completed: 'Completed', rejected: 'Declined', cancelled: 'Cancelled' }

export default function IncomingRequests() {
  const { bookings, loading, error, refresh } = useBookings()
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [service, setService] = useState('all')
  const services = [...new Map(bookings.map((b) => [b.service_id, b.service_name])).entries()]
  const filtered = useMemo(() => bookings.filter((b) => (tab === 'all' || b.status === tab)
    && (service === 'all' || String(b.service_id) === service)
    && [b.citizen_name, b.service_name, b.location, `BK-${b.booking_id}`].some((value) => value.toLowerCase().includes(search.trim().toLowerCase()))), [bookings, tab, service, search])

  return (
    <ProviderLayout title="Incoming requests" breadcrumb="Services">
      <div className="space-y-6 max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-2xl font-bold text-slate-900">Incoming requests</h1><p className="text-xs text-slate-500 mt-1">Review booking requests from citizens. Appointment times are in Cairo.</p></div>
          <button onClick={refresh} className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs"><RefreshCw size={14} /> Refresh</button>
        </div>
        <div className="flex gap-5 border-b border-slate-200 overflow-x-auto">
          {Object.entries(TABS).map(([value, label]) => <button key={value} onClick={() => setTab(value)} className={`pb-3 text-xs whitespace-nowrap border-b-2 ${tab === value ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500'}`}>{label} ({bookings.filter((b) => value === 'all' || b.status === value).length})</button>)}
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48"><Search size={14} className="absolute left-3 top-3 text-slate-400" /><input aria-label="Search requests" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search citizen, service, address or booking ID" className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-lg text-xs" /></div>
          <select aria-label="Filter by service" value={service} onChange={(e) => setService(e.target.value)} className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"><option value="all">All services</option>{services.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
        </div>
        {error && <p role="alert" className="text-xs bg-rose-50 text-rose-700 rounded-lg p-3">{error}</p>}
        {loading ? <p className="flex items-center gap-2 text-xs text-slate-500"><Loader2 size={15} className="animate-spin" /> Loading requests...</p> : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500"><tr>{['Request', 'Citizen', 'Service', 'Preferred appointment (Cairo)', 'Address', 'Status', 'Action'].map((label) => <th key={label} className="py-3 px-4 font-semibold">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((booking) => <tr key={booking.booking_id} className="hover:bg-slate-50"><td className="py-4 px-4 font-semibold">BK-{booking.booking_id}</td><td className="py-4 px-4">{booking.citizen_name}</td><td className="py-4 px-4">{booking.service_name}</td><td className="py-4 px-4 whitespace-nowrap">{formatAppointment(booking.start_time)}</td><td className="py-4 px-4 max-w-56 break-words">{booking.location}</td><td className="py-4 px-4"><span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full whitespace-nowrap">{BOOKING_STATUSES[booking.status] || booking.status}</span></td><td className="py-4 px-4"><Link className="text-blue-600 font-semibold" to={`/services/requests/${booking.booking_id}`}>Review</Link></td></tr>)}
                {!filtered.length && !error && <tr><td colSpan={7} className="p-10 text-center text-slate-500">{bookings.length ? 'No requests match these filters.' : 'No citizen requests yet. Requests will appear here when someone books your service.'}</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ProviderLayout>
  )
}
