import { Link } from 'react-router-dom';
import CitizenLayout from '../layouts/CitizenLayout';
import { Star, CheckCircle, ArrowLeft, Phone } from 'lucide-react';

export default function ServiceDetail() {
  return (
    <CitizenLayout title="VoltCare Electric">
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        {/* Back + breadcrumb */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Link to="/bookings" className="inline-flex items-center gap-1 text-xs text-blue-500 hover:underline font-medium">
              <ArrowLeft size={12} /> Back to My Bookings
            </Link>
            <div className="text-xs text-gray-400">
              <Link to="/browse-services" className="hover:text-blue-500">Browse Services</Link>
              {' / '}
              <span>Electrical services</span>
              {' / '}
              <span className="text-gray-600 font-medium">VoltCare Electric</span>
            </div>
          </div>
          <button className="flex items-center gap-1.5 border border-gray-200 text-gray-700 font-medium text-xs py-2 px-3 rounded-lg hover:bg-gray-50">
            <Phone size={13} /> Contact provider
          </button>
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-gray-900">VoltCare Electric</h1>

        {/* Main card */}
        <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-teal-100 text-teal-700 rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0">
              VE
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-semibold text-gray-900">Your local electrical specialists</p>
                    <span className="text-[11px] text-blue-600 bg-blue-50 border border-blue-200 rounded-full px-2 py-0.5 flex items-center gap-1 font-medium">
                      <CheckCircle size={10} /> City-verified
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">Licensed repairs, lighting &amp; safety checks</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="flex items-center gap-1">
                      <Star size={12} className="text-yellow-400 fill-yellow-400" />
                      <span className="text-xs font-semibold text-gray-700">4.9</span>
                      <span className="text-xs text-gray-400">(88 reviews)</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-green-600 font-medium flex items-center gap-1 justify-end">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>Available Nov 5
                  </span>
                  <p className="text-[11px] text-gray-400 mt-0.5">Contact provider for time slots</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {/* Left */}
          <div className="col-span-3 space-y-4">
            {/* Services & pricing */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Services &amp; pricing</h3>
              <div className="border border-gray-100 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900 text-sm">VoltCare Electric</p>
                  <p className="text-xs text-gray-500">Licensed diagnosis, repair &amp; installation</p>
                  <p className="text-[11px] text-gray-400 mt-1">Includes initial assessment and labour</p>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <p className="text-lg font-bold text-gray-900">$85</p>
                  <Link to="/bookings" className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold py-1.5 px-3 rounded-lg">
                    Book it
                  </Link>
                </div>
              </div>
              <p className="text-[11px] text-gray-400 mt-2">Additional materials charged separately. Final cost confirmed before work starts.</p>
            </div>

            {/* What this provider offers */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">What this provider offers</h3>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-teal-100 text-teal-700 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0">VE</div>
                <div>
                  <a href="#" className="text-blue-500 text-xs hover:underline font-medium">Electrical services</a>
                  <p className="font-semibold text-gray-900 text-sm mt-0.5">Licensed electrical care</p>
                  <p className="text-xs text-gray-500 mt-1">Covering fault diagnosis, emergency repairs, lighting installation, circuit testing, and home safety inspections.</p>
                  <p className="text-xs text-gray-400 mt-1">Discuss your requirements with the provider before booking.</p>
                </div>
              </div>
            </div>

            {/* Available November 5 */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900 text-sm">Available November 5</h3>
                <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>Open slots
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Starting from <span className="font-bold text-gray-900">$85</span> per visit</p>
                  <p className="text-[11px] text-gray-400">Materials billed separately if required</p>
                </div>
                <Link to="/bookings" className="bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold py-1.5 px-3 rounded-lg">
                  Book it
                </Link>
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="col-span-2">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 sticky top-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-4">About VoltCare Electric</h3>
              <p className="text-xs text-gray-500 mb-4">
                VoltCare Electric is a licensed electrical contractor serving Riverton residents since 2019. All technicians are fully certified and city-accredited, offering a range of residential electrical services.
              </p>
              <div className="space-y-2.5">
                {[
                  ['Provider', 'VoltCare Electric'],
                  ['Service category', 'Electrical services'],
                  ['Next available', 'November 5, 2026'],
                  ['Starting price', '$85 per visit'],
                ].map(([label, val]) => (
                  <div key={label} className="flex items-center justify-between py-1.5 border-b border-gray-50">
                    <span className="text-xs text-gray-500">{label}</span>
                    <span className="text-xs font-medium text-gray-800">{val}</span>
                  </div>
                ))}
              </div>
              <Link to="/bookings" className="w-full mt-4 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 text-sm">
                Book this provider
              </Link>
            </div>
          </div>
        </div>
      </div>
    </CitizenLayout>
  );
}
