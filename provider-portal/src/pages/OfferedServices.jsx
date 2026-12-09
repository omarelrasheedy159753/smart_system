import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { useSession } from '../session'
import { getServices, setServiceActive, CATEGORIES } from '../api/servicesApi'
import {
  Plus,
  Search,
  Bus,
  Users,
  Plane,
  Calendar as CalendarIcon,
  Edit3,
  Wrench,
  Sparkles,
  Zap,
  HeartPulse,
  Accessibility,
  Briefcase,
  Loader2,
} from 'lucide-react'

const CATEGORY_ICONS = {
  'Home maintenance': Wrench,
  Cleaning: Sparkles,
  Utilities: Zap,
  Health: HeartPulse,
  'Local transport': Bus,
  Accessibility: Accessibility,
  'Airport transfer': Plane,
  'Private charter': Users,
  'Special events': CalendarIcon,
}

function formatPrice(service) {
  const amount = Number.isInteger(service.price) ? service.price : service.price.toFixed(2)
  return `$${amount} / ${service.price_unit}`
}

function formatAvailability(service) {
  return [service.available_days, service.operating_hours].filter(Boolean).join(' · ') || '—'
}

export default function OfferedServices() {
  const provider = useSession()
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let cancelled = false
    getServices()
      .then((data) => { if (!cancelled) setServices(data.services) })
      .catch((err) => { if (!cancelled) setLoadError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  const counts = {
    all: services.length,
    active: services.filter((s) => s.is_active).length,
    inactive: services.filter((s) => !s.is_active).length,
  }

  const query = search.trim().toLowerCase()
  const filteredServices = services.filter((s) => {
    if (tab === 'active' && !s.is_active) return false
    if (tab === 'inactive' && s.is_active) return false
    if (category !== 'all' && s.category !== category) return false
    if (!query) return true
    return [s.service_name, s.description, s.category, s.service_area]
      .some((v) => v && v.toLowerCase().includes(query))
  })

  const toggleActive = async (service) => {
    setActionError('')
    setBusyId(service.service_id)
    try {
      const updated = await setServiceActive(service.service_id, !service.is_active)
      setServices((list) => list.map((s) => (s.service_id === updated.service_id ? updated : s)))
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const tabs = [
    { id: 'all', label: 'All services', count: counts.all },
    { id: 'active', label: 'Active', count: counts.active },
    { id: 'inactive', label: 'Inactive', count: counts.inactive },
  ]

  return (
    <ProviderLayout title="Offered services" breadcrumb="Services">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Offered services</h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage the services citizens can request from {provider?.organization_name || 'your organization'}.
            </p>
          </div>
          <Link
            to="/services/add"
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add service</span>
          </Link>
        </div>

        {/* Filters and Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="flex space-x-6 text-xs font-medium">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`pb-2 relative transition-colors ${
                  tab === t.id ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label} {loading ? '' : t.count}
                {tab === t.id && <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search services"
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700"
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {loadError && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-700" role="alert">
            Could not load your services: {loadError}
          </div>
        )}
        {actionError && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-700" role="alert">
            {actionError}
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading services...
          </div>
        )}

        {/* Empty states */}
        {!loading && !loadError && filteredServices.length === 0 && (
          <div className="bg-white rounded-xl border border-slate-200/90 p-10 text-center space-y-3">
            <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
            {services.length === 0 ? (
              <>
                <p className="text-sm font-semibold text-slate-800">You have no services yet</p>
                <p className="text-xs text-slate-500">Add your first service so citizens can find and request it.</p>
                <Link to="/services/add" className="inline-block text-xs font-semibold text-blue-600 hover:underline">
                  Add service
                </Link>
              </>
            ) : (
              <p className="text-xs text-slate-500">No services match your filters.</p>
            )}
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((service) => {
            const Icon = CATEGORY_ICONS[service.category] || Briefcase
            const busy = busyId === service.service_id
            return (
              <div
                key={service.service_id}
                className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-all space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                        service.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {service.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{service.service_name}</h3>
                  <div className="text-[10px] uppercase font-bold text-blue-600 tracking-wider mt-0.5">
                    {service.category || 'Uncategorized'}
                    {service.service_area && <span className="text-slate-400 normal-case font-medium tracking-normal"> · {service.service_area}</span>}
                  </div>
                  <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="grid grid-cols-2 text-xs">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Starting price</div>
                      <div className="font-semibold text-slate-800 mt-0.5">{formatPrice(service)}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Availability</div>
                      <div className="font-semibold text-slate-800 mt-0.5 text-[11px] truncate" title={formatAvailability(service)}>
                        {formatAvailability(service)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <Link
                      to={`/services/${service.service_id}/edit`}
                      className="flex items-center space-x-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                      <span>Edit service</span>
                    </Link>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggleActive(service)}
                      className={`text-xs font-medium disabled:opacity-50 ${
                        service.is_active ? 'text-slate-400 hover:text-slate-600' : 'text-blue-600 hover:text-blue-700'
                      }`}
                    >
                      {busy ? 'Saving...' : service.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </ProviderLayout>
  )
}
