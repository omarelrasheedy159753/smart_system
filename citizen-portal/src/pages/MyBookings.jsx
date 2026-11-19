import { useState } from 'react';
import { Link } from 'react-router-dom';
import CitizenLayout from '../layouts/CitizenLayout';
import { Plus, ArrowRight, MapPin, ChevronDown } from 'lucide-react';

const tabs = ['All bookings (5)', 'Upcoming (2)', 'Completed (2)', 'Cancelled (1)'];

const bookings = [
  {
    service: 'Kitchen sink repair',
    provider: 'ClearFlow Plumbing',
    id: '#BK-2048',
    date: 'Wed, Nov 4 • 10:00–11:00 AM',
    address: '18 Maple Avenue, Apt 4B',
    status: 'Confirmed',
    statusColor: 'text-blue-600 bg-blue-50',
    price: '$85.00',
    providerColor: 'bg-blue-100 text-blue-700',
    initials: 'CF',
  },
  {
    service: 'Standard home cleaning',
    provider: 'BrightHome Cleaning',
    id: '#BK-2041',
    date: 'Fri, Nov 6 • 9:00–11:00 AM',
    address: '18 Maple Avenue, Apt 4B',
    status: 'Confirmed',
    statusColor: 'text-blue-600 bg-blue-50',
    price: '$90.00',
    providerColor: 'bg-purple-100 text-purple-700',
    initials: 'BH',
  },
  {
    service: 'Seasonal garden care',
    provider: 'GreenRoots Garden Care',
    id: '#BK-1986',
    date: 'Oct 24, 2026 • 2:00–3:30 PM',
    address: '18 Maple Avenue, Apt 4B',
    status: 'Completed',
    statusColor: 'text-green-600 bg-green-50',
    price: '$110.00',
    providerColor: 'bg-green-100 text-green-700',
    initials: 'GR',
  },
  {
    service: 'Light fixture installation',
    provider: 'VoltCare Electric',
    id: '#BK-1932',
    date: 'Oct 12, 2026 • 11:00 AM–12:00 PM',
    address: '18 Maple Avenue, Apt 4B',
    status: 'Completed',
    statusColor: 'text-green-600 bg-green-50',
    price: '$85.00',
    providerColor: 'bg-teal-100 text-teal-700',
    initials: 'VE',
  },
  {
    service: 'Furniture assembly',
    provider: 'Riverton Handyman',
    id: '#BK-1904',
    date: 'Oct 5, 2026 • 3:00–4:00 PM',
    address: '18 Maple Avenue, Apt 4B',
    status: 'Cancelled',
    statusColor: 'text-gray-500 bg-gray-100',
    price: '$60.00',
    providerColor: 'bg-orange-100 text-orange-700',
    initials: 'RH',
  },
];

export default function MyBookings() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <CitizenLayout title="My Bookings">
      <div className="p-6 max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Your services, all in one place.</h1>
            <p className="text-gray-500 text-sm mt-1">Manage upcoming appointments and revisit your completed services.</p>
          </div>
          <Link
            to="/browse-services"
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold text-sm py-2 px-4 rounded-lg flex items-center gap-1.5"
          >
            <Plus size={15} /> Book a service
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200 pb-0">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-4 py-2 text-xs font-medium border-b-2 transition-all -mb-px ${
                activeTab === i
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search + filters */}
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search provider, service or booking ID"
            className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
          />
          <select className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none">
            <option>All services</option>
            <option>Plumbing</option>
            <option>Cleaning</option>
            <option>Electrical</option>
          </select>
          <select className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none">
            <option>Most recent</option>
            <option>Oldest first</option>
            <option>Upcoming first</option>
          </select>
        </div>

        {/* Booking list */}
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 hover:shadow-md transition-all">
              <div className="flex items-center gap-4">
                {/* Provider icon */}
                <div className={`w-10 h-10 ${b.providerColor} rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0`}>
                  {b.initials}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{b.service}</p>
                      <p className="text-xs text-gray-500">{b.provider} <span className="text-gray-400">{b.id}</span></p>
                    </div>
                    <span className={`text-xs font-medium rounded-full px-2.5 py-0.5 flex items-center gap-1 flex-shrink-0 ${b.statusColor}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        b.status === 'Confirmed' ? 'bg-blue-500' :
                        b.status === 'Completed' ? 'bg-green-500' : 'bg-gray-400'
                      }`}></span>
                      {b.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-1.5">
                    <p className="text-xs text-gray-500">{b.date}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <MapPin size={11} /> {b.address}
                    </div>
                  </div>
                </div>

                {/* Price + View */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  <p className="text-sm font-bold text-gray-900">{b.price}</p>
                  <Link
                    to={`/service/clearflow`}
                    className="text-xs text-blue-500 font-medium hover:underline flex items-center gap-1"
                  >
                    View Details <ArrowRight size={11} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-xs text-gray-400">Showing all 5 bookings</span>
          <a href="#" className="text-xs text-blue-500 hover:underline flex items-center gap-1 font-medium">
            Need help with a booking? Contact support <ArrowRight size={11} />
          </a>
        </div>
      </div>
    </CitizenLayout>
  );
}
