import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { createBooking } from '../api/bookingsApi';
import { cairoInputValue, cairoInputToIso } from '../utils/bookingFormat';
import { formatPrice } from '../utils/serviceFormat';
import ServiceAddressSelect from './ServiceAddressSelect';
import { CAPITAL_PLACES } from '../utils/capitalPlaces';

export default function BookingForm({ service }) {
  const navigate = useNavigate();
  const [time, setTime] = useState('');
  const [minimumTime] = useState(() => cairoInputValue(Date.now()));
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const input = 'w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200';

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      const start = cairoInputToIso(time);
      const place = CAPITAL_PLACES.find((option) => option.id === location);
      if (!place) throw new Error('Choose a service address from the New Capital locations.');
      const booking = await createBooking({
        provider_service_id: service.provider_service_id,
        start_time: start,
        location: `${place.label}, New Administrative Capital`, notes,
      });
      navigate('/bookings', { state: { createdBookingId: booking.booking_id } });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form id="request-booking" onSubmit={submit} className="mt-5 pt-4 border-t border-gray-100 space-y-3 scroll-mt-6">
      <h3 className="font-semibold text-gray-900 text-sm">Request this service</h3>
      <p className="text-xs text-gray-500">Choose a preferred appointment. {service.provider_name} will accept or decline your request.</p>
      <label className="block text-xs font-medium text-gray-700">
        Preferred date and time (Cairo)
        <input type="datetime-local" required value={time} min={minimumTime} onChange={(e) => setTime(e.target.value)} className={`${input} mt-1`} />
      </label>
      <ServiceAddressSelect value={location} onChange={setLocation} />
      <label className="block text-xs font-medium text-gray-700">
        What do you need? (optional)
        <textarea rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Describe the work, building / apartment and any access instructions" className={`${input} mt-1`} />
      </label>
      <p className="text-xs text-gray-500">Starting rate: <strong>{formatPrice(service)}</strong>. The provider confirms the appointment and final cost before work starts.</p>
      {error && <p role="alert" className="text-xs text-red-700 bg-red-50 rounded-lg p-3">{error}</p>}
      <button disabled={saving} className="w-full bg-blue-500 hover:bg-blue-600 disabled:opacity-60 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 text-sm">
        {saving && <Loader2 size={15} className="animate-spin" />}{saving ? 'Sending request...' : 'Send booking request'}
      </button>
    </form>
  );
}
