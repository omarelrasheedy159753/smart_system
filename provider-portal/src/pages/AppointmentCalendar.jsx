import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, RefreshCw } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import { useBookings } from '../hooks/useBookings'
import { appointmentDate, BOOKING_STATUSES, formatAppointment } from '../utils/bookingFormat'

export default function AppointmentCalendar() {
  const { bookings, loading, error, refresh } = useBookings()
  const [date, setDate] = useState(() => appointmentDate(Date.now()))
  const [view, setView] = useState('week')
  const end = new Date(`${date}T00:00:00Z`)
  end.setUTCDate(end.getUTCDate() + (view === 'week' ? 7 : 1))
  const endDate = Number.isFinite(end.getTime()) ? end.toISOString().slice(0, 10) : ''
  const appointments = bookings.filter((b) => ['confirmed', 'in_progress', 'completed'].includes(b.status)
    && appointmentDate(b.start_time) >= date && appointmentDate(b.start_time) < endDate)
    .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))

  return (
    <ProviderLayout title="Calendar" breadcrumb="Services">
      <div className="space-y-5 max-w-6xl">
        <div className="flex flex-wrap justify-between items-center gap-3"><div><h1 className="text-2xl font-bold text-slate-900">Appointment calendar</h1><p className="text-xs text-slate-500 mt-1">Accepted service appointments. All times are in Cairo.</p></div><button onClick={refresh} className="flex items-center gap-2 text-xs border border-slate-200 bg-white rounded-lg px-3 py-2"><RefreshCw size={14} /> Refresh</button></div>
        <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-xl border border-slate-200">
          <button onClick={() => setDate(appointmentDate(Date.now()))} className="px-3 py-2 border border-slate-200 rounded-lg text-xs">Today</button>
          <input aria-label="First appointment date" type="date" required value={date} onChange={(e) => { if (e.target.value) setDate(e.target.value) }} className="border border-slate-200 rounded-lg px-3 py-2 text-xs" />
          <select aria-label="Calendar range" value={view} onChange={(e) => setView(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-xs"><option value="day">One day</option><option value="week">Next 7 days</option></select>
          <span className="text-xs text-slate-500">{appointments.length} appointment{appointments.length === 1 ? '' : 's'}</span>
          <Link to="/services/requests" className="ml-auto text-xs text-blue-600">Review incoming requests</Link>
        </div>
        {error && <p role="alert" className="text-xs bg-rose-50 text-rose-700 p-3 rounded-lg">{error}</p>}
        {loading ? <p className="flex items-center gap-2 text-xs text-slate-500"><Loader2 size={15} className="animate-spin" /> Loading appointments...</p> : <div className="space-y-3">
          {appointments.map((booking) => <Link key={booking.booking_id} to={`/services/requests/${booking.booking_id}`} className="block bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300"><div className="flex flex-wrap justify-between gap-2"><h2 className="text-sm font-bold text-slate-900">{booking.service_name} · {booking.citizen_name}</h2><span className="text-xs text-blue-600">{BOOKING_STATUSES[booking.status]}</span></div><p className="text-xs text-slate-600 mt-2">{formatAppointment(booking.start_time)} (Cairo)</p><p className="text-xs text-slate-500 mt-1">{booking.location} · BK-{booking.booking_id}</p></Link>)}
          {!appointments.length && !error && <p className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">No confirmed appointments in this date range. Accepted requests will appear here.</p>}
        </div>}
      </div>
    </ProviderLayout>
  )
}
