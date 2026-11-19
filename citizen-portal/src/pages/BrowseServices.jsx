import { useState } from 'react';
import { Link } from 'react-router-dom';
import CitizenLayout from '../layouts/CitizenLayout';
import { Star, Bookmark, ArrowRight, CheckCircle } from 'lucide-react';

const categories = ['All services', 'Plumbing', 'Cleaning', 'Electrical', 'Gardening', 'Handyman', 'Moving'];

const providers = [
  { id: 'clearflow', initials: 'CF', color: 'bg-blue-100 text-blue-700', name: 'ClearFlow Plumbing', category: 'Plumbing & repairs', rating: '4.9', reviews: 128, available: 'Available Nov 4', price: '$75/visit' },
  { id: 'brighthome', initials: 'BH', color: 'bg-purple-100 text-purple-700', name: 'BrightHome Cleaning', category: 'Home cleaning', rating: '4.8', reviews: 86, available: 'Available tomorrow', price: '$45/visit' },
  { id: 'voltcare', initials: 'VE', color: 'bg-teal-100 text-teal-700', name: 'VoltCare Electric', category: 'Electrical services', rating: '4.9', reviews: 88, available: 'Available Nov 5', price: '$85/visit' },
  { id: 'greenroots', initials: 'GR', color: 'bg-green-100 text-green-700', name: 'GreenRoots Garden Care', category: 'Garden & outdoors', rating: '4.7', reviews: 62, available: 'Available Nov 4', price: '$55/visit' },
  { id: 'handyman', initials: 'RH', color: 'bg-orange-100 text-orange-700', name: 'Riverton Handyman', category: 'Home maintenance', rating: '4.8', reviews: 112, available: 'Available tomorrow', price: '$60/visit' },
  { id: 'citylift', initials: 'CL', color: 'bg-indigo-100 text-indigo-700', name: 'CityLift Moving', category: 'Moving & hauling', rating: '4.8', reviews: 71, available: 'Available Nov 6', price: '$95/visit' },
];

export default function BrowseServices() {
  const [activeTab, setActiveTab] = useState('All services');

  return (
    <CitizenLayout title="Browse Services">
      <div className="p-6 max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Local expertise. Less hassle.</h1>
            <p className="text-gray-500 text-sm mt-1">Book verified professionals trusted by your Riverton neighbors.</p>
          </div>
          <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium bg-green-50 border border-green-200 rounded-full px-3 py-1">
            <CheckCircle size={12} />
            All providers city-verified
          </div>
        </div>

        {/* Search */}
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="What can we help you with?"
            className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
          />
          <select className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none">
            <option>Riverton • All areas</option>
            <option>Downtown</option>
            <option>Northside</option>
          </select>
          <select className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none">
            <option>Top rated</option>
            <option>Most reviews</option>
            <option>Earliest available</option>
          </select>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                activeTab === cat
                  ? 'bg-blue-500 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Providers header */}
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recommended providers</h2>
          <span className="text-xs text-gray-400">24 providers serving your area</span>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-3 gap-4">
          {providers.map((p) => (
            <div key={p.id} className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 hover:shadow-md transition-all relative">
              {/* Bookmark */}
              <button className="absolute top-3 right-3 text-gray-300 hover:text-blue-400">
                <Bookmark size={16} />
              </button>

              {/* Provider icon */}
              <div className={`w-10 h-10 ${p.color} rounded-xl flex items-center justify-center font-bold text-sm mb-3`}>
                {p.initials}
              </div>

              <h3 className="font-semibold text-gray-900 text-sm leading-tight pr-5">{p.name}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{p.category}</p>

              {/* Stars */}
              <div className="flex items-center gap-1 mt-2">
                <Star size={12} className="text-yellow-400 fill-yellow-400" />
                <span className="text-xs font-semibold text-gray-700">{p.rating}</span>
                <span className="text-xs text-gray-400">({p.reviews} reviews)</span>
              </div>

              {/* Availability */}
              <div className="flex items-center gap-1 mt-1.5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                <span className="text-xs text-green-600 font-medium">{p.available}</span>
              </div>

              {/* Price + button */}
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                <div>
                  <span className="text-[10px] text-gray-400">Starting from</span>
                  <p className="text-sm font-bold text-gray-900">{p.price}</p>
                </div>
                <Link
                  to={`/service/${p.id}`}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold text-xs py-1.5 px-3 rounded-lg flex items-center gap-1"
                >
                  View Details <ArrowRight size={11} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CitizenLayout>
  );
}
