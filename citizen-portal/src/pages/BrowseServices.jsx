import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Bookmark, ArrowRight, CheckCircle, Search, X, Loader2, MapPin } from 'lucide-react';
import { getServices } from '../api/servicesApi';
import { initials, avatarColor, formatPrice, formatAvailability } from '../utils/serviceFormat';

const ALL_CATEGORIES = 'All services';
const ALL_AREAS = 'All areas';

const SORT_OPTIONS = ['Top rated', 'Most reviews', 'Newest', 'Price: low to high', 'Price: high to low'];

// Unique, sorted, non-empty values of one field
function uniqueValues(list, field) {
  return [...new Set(list.map((s) => s[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

export default function BrowseServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES);
  const [search, setSearch] = useState('');
  const [area, setArea] = useState(ALL_AREAS);
  const [sort, setSort] = useState('Top rated');
  const [saved, setSaved] = useState({});

  useEffect(() => {
    let cancelled = false;
    getServices()
      .then((data) => { if (!cancelled) setServices(data); })
      .catch((err) => { if (!cancelled) setLoadError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Pills and area list come from the real services
  const categories = useMemo(() => [ALL_CATEGORIES, ...uniqueValues(services, 'category')], [services]);
  const areas = useMemo(() => [ALL_AREAS, ...uniqueValues(services, 'service_area')], [services]);
  const providerCount = new Set(services.map((s) => s.provider_id)).size;

  function toggleSave(id) {
    setSaved((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function clearFilters() {
    setSearch('');
    setActiveCategory(ALL_CATEGORIES);
    setArea(ALL_AREAS);
  }

  const filtered = useMemo(() => {
    let list = [...services];

    if (activeCategory !== ALL_CATEGORIES) list = list.filter((s) => s.category === activeCategory);
    if (area !== ALL_AREAS) list = list.filter((s) => s.service_area === area);

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((s) => [s.service_name, s.provider_name, s.category, s.description, s.service_area]
        .some((v) => v && v.toLowerCase().includes(q)));
    }

    // Services with no ratings yet go after rated ones
    const rating = (s) => s.rating ?? -1;
    if (sort === 'Top rated') list.sort((a, b) => rating(b) - rating(a) || b.review_count - a.review_count);
    if (sort === 'Most reviews') list.sort((a, b) => b.review_count - a.review_count);
    if (sort === 'Newest') list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    if (sort === 'Price: low to high') list.sort((a, b) => a.price - b.price);
    if (sort === 'Price: high to low') list.sort((a, b) => b.price - a.price);

    return list;
  }, [services, activeCategory, search, area, sort]);

  return (
    <main className="min-h-screen bg-gray-50" aria-label="Browse Services">
      <div className="p-6 max-w-6xl mx-auto space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Local expertise. Less hassle.</h1>
            <p className="text-gray-500 text-sm mt-1">Book trusted professionals offering services in your city.</p>
          </div>
          {!loading && !loadError && (
            <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium bg-green-50 border border-green-200 rounded-full px-3 py-1 whitespace-nowrap">
              <CheckCircle size={12} />
              {providerCount} provider{providerCount === 1 ? '' : 's'} • {services.length} service{services.length === 1 ? '' : 's'}
            </div>
          )}
        </div>

        {/* Search bar + dropdowns */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="What can we help you with?"
              className="w-full border border-gray-200 rounded-lg pl-9 pr-9 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            {areas.map((a) => <option key={a}>{a}</option>)}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            {SORT_OPTIONS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results header */}
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">
            {activeCategory === ALL_CATEGORIES ? 'Available services' : activeCategory}
          </h2>
          {!loading && (
            <span className="text-xs text-gray-400">
              {filtered.length} service{filtered.length !== 1 ? 's' : ''} found
            </span>
          )}
        </div>

        {loadError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700" role="alert">
            Could not load services: {loadError}
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Loader2 size={16} className="animate-spin" /> Loading services...
          </div>
        )}

        {/* Grid */}
        {!loading && !loadError && (filtered.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-10 text-center">
            <Search size={32} className="mx-auto text-gray-300 mb-3" />
            {services.length === 0 ? (
              <>
                <p className="text-sm font-medium text-gray-500">No services are available yet</p>
                <p className="text-xs text-gray-400 mt-1">Check back soon — providers are adding new services.</p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-gray-500">No services found</p>
                <p className="text-xs text-gray-400 mt-1">Try a different search, category or area</p>
                <button type="button" onClick={clearFilters} className="mt-4 text-xs text-blue-500 hover:underline">
                  Clear filters
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((s) => (
              <div key={s.provider_service_id} className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 hover:shadow-md transition-all relative group flex flex-col">
                {/* Bookmark (this visit only) */}
                <button
                  type="button"
                  onClick={() => toggleSave(s.provider_service_id)}
                  className={`absolute top-3 right-3 transition-colors ${
                    saved[s.provider_service_id] ? 'text-blue-500' : 'text-gray-300 hover:text-blue-400'
                  }`}
                  title={saved[s.provider_service_id] ? 'Saved' : 'Save'}
                  aria-label={saved[s.provider_service_id] ? 'Saved' : 'Save'}
                >
                  <Bookmark size={16} className={saved[s.provider_service_id] ? 'fill-blue-500' : ''} />
                </button>

                {/* Provider avatar */}
                <div className={`w-10 h-10 ${avatarColor(s.provider_id)} rounded-xl flex items-center justify-center font-bold text-sm mb-3`}>
                  {initials(s.provider_name)}
                </div>

                <h3 className="font-semibold text-gray-900 text-sm leading-tight pr-5">{s.service_name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{s.provider_name} • {s.category || 'Service'}</p>

                {/* Rating from citizens' bookings */}
                <div className="flex items-center gap-1 mt-2">
                  <Star size={12} className={s.rating != null ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                  {s.rating != null ? (
                    <>
                      <span className="text-xs font-semibold text-gray-700">{s.rating.toFixed(1)}</span>
                      <span className="text-xs text-gray-400">({s.review_count} review{s.review_count === 1 ? '' : 's'})</span>
                    </>
                  ) : (
                    <span className="text-xs text-gray-400">New • no reviews yet</span>
                  )}
                </div>

                {/* Availability */}
                <div className="flex items-center gap-1 mt-1.5">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0" />
                  <span className="text-xs text-green-600 font-medium truncate">{formatAvailability(s)}</span>
                </div>

                {/* Area tag */}
                {s.service_area && (
                  <span className="inline-flex items-center gap-1 self-start mt-1.5 text-[10px] text-gray-500 bg-gray-50 border border-gray-100 rounded-full px-2 py-0.5">
                    <MapPin size={10} /> {s.service_area}
                  </span>
                )}

                {/* Price + link */}
                <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50">
                  <div className="mt-3">
                    <span className="text-[10px] text-gray-400">Starting from</span>
                    <p className="text-sm font-bold text-gray-900">{formatPrice(s)}</p>
                  </div>
                  <Link
                    to={`/service/${s.service_id}?provider=${s.provider_id}`}
                    className="mt-3 bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold text-xs py-1.5 px-3 rounded-lg flex items-center gap-1 transition-colors"
                  >
                    View Details <ArrowRight size={11} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </main>
  );
}
