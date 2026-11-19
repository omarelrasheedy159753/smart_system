import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Plus, 
  Search, 
  ChevronDown, 
  Bus, 
  Users, 
  Plane, 
  Moon, 
  Calendar as CalendarIcon, 
  Edit3 
} from 'lucide-react'

export default function OfferedServices() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('all')

  const services = [
    {
      id: 1,
      name: 'Accessible shuttle',
      category: 'ACCESSIBILITY',
      desc: 'Wheelchair-friendly, door-to-door travel for medical visits and everyday journeys.',
      price: '$12 / trip',
      availability: 'Daily · 06:00–22:00',
      status: 'Active',
      icon: Bus,
    },
    {
      id: 2,
      name: 'Community shuttle',
      category: 'LOCAL TRANSPORT',
      desc: 'Reliable neighborhood connections to clinics, libraries and community spaces.',
      price: '$3 / trip',
      availability: 'Mon–Sat · 06:00–21:00',
      status: 'Active',
      icon: Users,
    },
    {
      id: 3,
      name: 'Airport connection',
      category: 'AIRPORT TRANSFER',
      desc: 'Scheduled shared transfers between Harbor neighborhoods and the airport.',
      price: '$25 / seat',
      availability: 'Daily · 04:00–23:00',
      status: 'Active',
      icon: Plane,
    },
    {
      id: 4,
      name: 'Group transfer',
      category: 'PRIVATE CHARTER',
      desc: 'Flexible transport for community organizations and group events.',
      price: '$95 / hour',
      availability: 'By appointment',
      status: 'Active',
      icon: Users,
    },
    {
      id: 5,
      name: 'Evening express',
      category: 'LOCAL TRANSPORT',
      desc: 'Direct evening service connecting the city center and North Harbor.',
      price: '$5 / trip',
      availability: 'Seasonal · Unavailable',
      status: 'Inactive',
      icon: Moon,
    },
    {
      id: 6,
      name: 'Event shuttle',
      category: 'SPECIAL EVENTS',
      desc: 'Dedicated shuttle operations for festivals and city-sponsored events.',
      price: '$120 / hour',
      availability: 'By appointment',
      status: 'Active',
      icon: CalendarIcon,
    },
  ]

  const filteredServices = services.filter((s) => {
    if (tab === 'active') return s.status === 'Active'
    if (tab === 'inactive') return s.status === 'Inactive'
    return true
  })

  return (
    <ProviderLayout title="Offered services" breadcrumb="Services">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Offered services</h1>
            <p className="text-xs text-slate-500 mt-1">Manage the services citizens can request from Harbor Transit.</p>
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
            <button
              onClick={() => setTab('all')}
              className={`pb-2 relative transition-colors ${
                tab === 'all' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All services 6
              {tab === 'all' && <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
            </button>
            <button
              onClick={() => setTab('active')}
              className={`pb-2 relative transition-colors ${
                tab === 'active' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Active 5
              {tab === 'active' && <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
            </button>
            <button
              onClick={() => setTab('inactive')}
              className={`pb-2 relative transition-colors ${
                tab === 'inactive' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Inactive 1
              {tab === 'inactive' && <span className="absolute -bottom-3 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search services"
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <select className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>All categories</option>
              <option>Accessibility</option>
              <option>Local Transport</option>
              <option>Airport Transfer</option>
            </select>
          </div>
        </div>

        {/* 3x2 Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((service) => {
            const Icon = service.icon
            return (
              <div
                key={service.id}
                className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-all space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                        service.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {service.status}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{service.name}</h3>
                  <div className="text-[10px] uppercase font-bold text-blue-600 tracking-wider mt-0.5">
                    {service.category}
                  </div>
                  <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                    {service.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="grid grid-cols-2 text-xs">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Starting price</div>
                      <div className="font-semibold text-slate-800 mt-0.5">{service.price}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-slate-400">Availability</div>
                      <div className="font-semibold text-slate-800 mt-0.5 text-[11px] truncate">
                        {service.availability}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button className="flex items-center space-x-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 transition-colors">
                      <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                      <span>Edit service</span>
                    </button>
                    {service.status === 'Active' ? (
                      <button className="text-xs text-slate-400 hover:text-slate-600 font-medium">
                        Deactivate
                      </button>
                    ) : (
                      <button className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                        Activate
                      </button>
                    )}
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

