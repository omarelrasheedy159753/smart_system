import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Star, ArrowLeft, MessageSquare, Clock, MapPin, Loader2, ArrowRight } from 'lucide-react';
import { getService } from '../api/servicesApi';
import BookingForm from '../components/BookingForm';
import { initials, avatarColor, formatMoney, formatPrice, formatAvailability } from '../utils/serviceFormat';

function Rating({ service }) {
  if (service.rating == null) {
    return <span className="text-xs text-gray-400">New • no reviews yet</span>;
  }
  return (
    <span className="flex items-center gap-1">
      <Star size={12} className="text-yellow-400 fill-yellow-400" />
      <span className="text-xs font-semibold text-gray-700">{service.rating.toFixed(1)}</span>
      <span className="text-xs text-gray-400">({service.review_count} review{service.review_count === 1 ? '' : 's'})</span>
    </span>
  );
}

export default function ServiceDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const providerId = searchParams.get('provider');
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [loadedKey, setLoadedKey] = useState('');
  const requestKey = `${id}:${providerId || ''}`;
  const error = loadedKey === requestKey ? loadError : '';

  useEffect(() => {
    let cancelled = false;
    getService(id, providerId)
      .then((result) => { if (!cancelled) { setData(result); setLoadError(''); setLoadedKey(requestKey); } })
      .catch((err) => { if (!cancelled) { setLoadError(err.message); setLoadedKey(requestKey); } });
    return () => { cancelled = true; };
  }, [id, providerId, requestKey]);

  const service = data?.service;
  // Response for an older id while a new one loads
  const loading = !error && (loadedKey !== requestKey || !service || String(service.service_id) !== String(id)
    || (providerId && String(service.provider_id) !== providerId));

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50" aria-label="Service not found">
        <div className="p-6 max-w-6xl mx-auto space-y-3">
          <Link to="/browse-services" className="inline-flex items-center gap-1 text-xs text-blue-500 hover:underline font-medium">
            <ArrowLeft size={12} /> Back to Browse Services
          </Link>
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-8 text-center">
            <p className="text-sm font-medium text-gray-700">{error}</p>
            <p className="text-xs text-gray-400 mt-1">It may have been removed or is not available right now.</p>
          </div>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50" aria-label="Loading service">
        <div className="p-6 max-w-6xl mx-auto flex items-center gap-2 text-sm text-gray-500">
          <Loader2 size={16} className="animate-spin" /> Loading service...
        </div>
      </main>
    );
  }

  const others = data.provider_services;
  const color = avatarColor(service.provider_id);

  return (
    <main className="min-h-screen bg-gray-50" aria-label={service.service_name}>
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        {/* Back + breadcrumb */}
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <Link to="/browse-services" className="inline-flex items-center gap-1 text-xs text-blue-500 hover:underline font-medium">
              <ArrowLeft size={12} /> Back to Browse Services
            </Link>
            <div className="text-xs text-gray-400">
              <Link to="/browse-services" className="hover:text-blue-500">Browse Services</Link>
              {service.category && <>{' / '}<span>{service.category}</span></>}
              {' / '}
              <span className="text-gray-600 font-medium">{service.service_name}</span>
            </div>
          </div>
          <Link
            to={`/complaints?to=${service.provider_id}`}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-700 font-medium text-xs py-2 px-3 rounded-lg hover:bg-gray-50 bg-white"
          >
            <MessageSquare size={13} /> Complain to provider
          </Link>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900">{service.service_name}</h1>

        {/* Main card */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5">
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 ${color} rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0`}>
              {initials(service.provider_name)}
            </div>
            <div className="flex-1 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-gray-900">{service.provider_name}</p>
                <p className="text-xs text-gray-500">{service.category || 'Service'}</p>
                <div className="mt-1.5"><Rating service={service} /></div>
              </div>
              <div className="text-right">
                <span className="text-xs text-green-600 font-medium flex items-center gap-1 justify-end">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>{formatAvailability(service)}
                </span>
                {service.service_area && (
                  <p className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1 justify-end">
                    <MapPin size={10} /> {service.service_area}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Left */}
          <div className="lg:col-span-3 space-y-4">
            {/* About this service */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-2">About this service</h3>
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{service.description}</p>
            </div>

            {/* Pricing */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Pricing</h3>
              <div className="border border-gray-100 rounded-xl p-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{service.service_name}</p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                    <Clock size={11} /> {formatAvailability(service)}
                  </p>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <p className="text-lg font-bold text-gray-900">
                    {formatMoney(service.price)}<span className="text-xs font-medium text-gray-500"> / {service.price_unit}</span>
                  </p>
                  <a href="#request-booking" className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold py-1.5 px-3 rounded-lg">
                    Request booking
                  </a>
                </div>
              </div>
              <p className="text-[11px] text-gray-400 mt-2">Starting price. The final cost is confirmed with the provider before work starts.</p>
            </div>

            {/* More from this provider */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">More from {service.provider_name}</h3>
              {others.length === 0 ? (
                <p className="text-xs text-gray-400">This provider has no other services right now.</p>
              ) : (
                <div className="space-y-2">
                  {others.map((o) => (
                    <Link
                      key={o.service_id}
                      to={`/service/${o.service_id}?provider=${o.provider_id}`}
                      className="flex items-center justify-between gap-3 border border-gray-100 rounded-lg p-3 hover:border-blue-200 hover:bg-blue-50/30 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{o.service_name}</p>
                        <p className="text-[11px] text-gray-400 truncate">{o.category} • {formatAvailability(o)}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-sm font-semibold text-gray-800">{formatPrice(o)}</span>
                        <ArrowRight size={13} className="text-blue-500" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 lg:sticky lg:top-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-4">Service summary</h3>
              <div className="space-y-2.5">
                {[
                  ['Provider', service.provider_name],
                  ['Category', service.category || '—'],
                  ['Service area', service.service_area || '—'],
                  ['Available', service.available_days || '—'],
                  ['Hours', service.operating_hours || '—'],
                  ['Starting price', `${formatMoney(service.price)} per ${service.price_unit}`],
                ].map(([label, val]) => (
                  <div key={label} className="flex items-center justify-between gap-3 py-1.5 border-b border-gray-50">
                    <span className="text-xs text-gray-500">{label}</span>
                    <span className="text-xs font-medium text-gray-800 text-right">{val}</span>
                  </div>
                ))}
              </div>
              <BookingForm key={service.provider_service_id} service={service} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
