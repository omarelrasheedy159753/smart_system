import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Loader2, MapPin, MessageSquare, Search, RefreshCw } from 'lucide-react';
import { useBookings } from '../hooks/useBookings';
import { cancelBooking } from '../api/bookingsApi';
import { BOOKING_STATUSES, formatAppointment } from '../utils/bookingFormat';
import { avatarColor, initials, formatPrice } from '../utils/serviceFormat';

const TABS = ['All', 'Pending', 'Upcoming', 'Completed', 'Cancelled'];
function matchesTab(booking, tab) {
  if (tab === 'Pending') return booking.status === 'pending';
  if (tab === 'Upcoming') return ['confirmed', 'in_progress'].includes(booking.status);
  if (tab === 'Completed') return booking.status === 'completed';
  if (tab === 'Cancelled') return ['cancelled', 'rejected'].includes(booking.status);
  return true;
}

export default function MyBookings() {
  const { bookings, loading, error, refresh } = useBookings();
  const route = useLocation();
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All services');
  const [sort, setSort] = useState('Newest requests');
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState('');
  const categories = [...new Set(bookings.map((b) => b.category).filter(Boolean))].sort();
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = bookings.filter((b) => matchesTab(b, tab)
      && (category === 'All services' || b.category === category)
      && (!query || [b.provider_name, b.service_name, `BK-${b.booking_id}`, b.location].some((value) => value.toLowerCase().includes(query))));
    if (sort === 'Appointment date') list.sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
    else if (sort === 'Price: low to high') list.sort((a, b) => a.price - b.price);
    else list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.booking_id - a.booking_id);
    return list;
  }, [bookings, search, tab, category, sort]);

  async function cancel(id) {
    setBusy(id);
    setActionError('');
    try { await cancelBooking(id); refresh(); }
    catch (err) { setActionError(err.message); refresh(); }
    finally { setBusy(null); }
  }

  return (
    <main className="min-h-screen bg-gray-50" aria-label="My Bookings">
      <div className="p-6 max-w-5xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h1 className="text-2xl font-bold text-gray-900">My bookings</h1><p className="text-sm text-gray-500 mt-1">Track your requests and appointments. All times are in Cairo.</p></div>
          <button onClick={refresh} className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs"><RefreshCw size={14} /> Refresh</button>
        </div>
        {route.state?.createdBookingId && <p role="status" className="bg-green-50 text-green-800 border border-green-200 rounded-lg p-3 text-sm">Request BK-{route.state.createdBookingId} was sent. Your provider will confirm the appointment.</p>}
        {(error || actionError) && <p role="alert" className="bg-red-50 text-red-700 rounded-lg p-3 text-sm">{actionError || error}</p>}
        <div className="flex gap-1 border-b border-gray-200 overflow-x-auto">
          {TABS.map((value) => <button key={value} onClick={() => setTab(value)} className={`px-4 py-2 text-xs font-medium whitespace-nowrap border-b-2 ${tab === value ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'}`}>{value} ({bookings.filter((b) => matchesTab(b, value)).length})</button>)}
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48"><Search size={15} className="absolute left-3 top-3 text-gray-400" /><input aria-label="Search bookings" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search provider, service, address or booking ID" className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2.5 text-sm bg-white" /></div>
          <select aria-label="Service category" value={category} onChange={(e) => setCategory(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"><option>All services</option>{categories.map((value) => <option key={value}>{value}</option>)}</select>
          <select aria-label="Sort bookings" value={sort} onChange={(e) => setSort(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white">{['Newest requests', 'Appointment date', 'Price: low to high'].map((value) => <option key={value}>{value}</option>)}</select>
        </div>
        {loading ? <p className="flex items-center gap-2 text-sm text-gray-500"><Loader2 size={16} className="animate-spin" /> Loading bookings...</p> : (
          <div className="space-y-3">
            {filtered.map((booking) => (
              <article key={booking.booking_id} className="bg-white border border-gray-100 rounded-xl shadow-sm p-5 space-y-3">
                <div className="flex flex-wrap items-start gap-3">
                  <div className={`w-10 h-10 ${avatarColor(booking.provider_id)} rounded-xl flex items-center justify-center font-bold text-sm`}>{initials(booking.provider_name)}</div>
                  <div className="flex-1 min-w-40"><h2 className="font-semibold text-gray-900 text-sm">{booking.service_name}</h2><p className="text-xs text-gray-500">{booking.provider_name} · BK-{booking.booking_id}</p></div>
                  <span className={`text-xs font-medium rounded-full px-3 py-1 ${booking.status === 'completed' ? 'bg-green-50 text-green-700' : ['cancelled', 'rejected'].includes(booking.status) ? 'bg-gray-100 text-gray-500' : 'bg-blue-50 text-blue-700'}`}>{BOOKING_STATUSES[booking.status] || booking.status}</span>
                </div>
                <p className="text-sm text-gray-700">{formatAppointment(booking.start_time)} (Cairo)</p>
                <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={13} />{booking.location}</p>
                {booking.notes && <p className="text-xs text-gray-600 whitespace-pre-wrap">{booking.notes}</p>}
                {booking.status === 'pending' && <p className="text-xs text-amber-700">This is a preferred time. Your appointment is confirmed when the provider accepts.</p>}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-500">Starting rate at request: <strong className="text-gray-800">{formatPrice(booking)}</strong></span>
                  <div className="flex items-center gap-4">
                    {['pending', 'confirmed'].includes(booking.status) && <button disabled={busy !== null} onClick={() => cancel(booking.booking_id)} className="text-xs text-red-600 hover:underline disabled:opacity-50">{busy === booking.booking_id ? 'Cancelling...' : 'Cancel booking'}</button>}
                    <Link to={`/complaints?to=${booking.provider_id}&subject=${encodeURIComponent(`Booking BK-${booking.booking_id}: ${booking.service_name}`)}`} className="flex items-center gap-1 text-xs text-gray-600 hover:text-blue-600"><MessageSquare size={12} /> Message / Complain</Link>
                    <Link to={`/service/${booking.service_id}?provider=${booking.provider_id}`} className="flex items-center gap-1 text-xs text-blue-600">Service details <ArrowRight size={12} /></Link>
                  </div>
                </div>
              </article>
            ))}
            {!filtered.length && !error && <div className="bg-white border border-gray-100 rounded-xl p-10 text-center"><p className="text-sm text-gray-600">{bookings.length ? 'No bookings match these filters.' : 'You have no bookings yet.'}</p><Link to="/browse-services" className="inline-block mt-3 text-sm text-blue-600">Browse services</Link></div>}
          </div>
        )}
      </div>
    </main>
  );
}
