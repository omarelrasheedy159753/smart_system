import React from 'react'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Bus, 
  Route as RouteIcon, 
  CheckCircle2, 
  Wrench, 
  Download, 
  Plus, 
  Search, 
  ChevronDown 
} from 'lucide-react'

export default function ManageBuses() {
  const buses = [
    { id: 'BUS-104', plate: 'HT 104 CA', driver: 'Daniel Brooks', capacity: '32 seats', route: 'R-12 · Harbor', status: 'On route' },
    { id: 'BUS-108', plate: 'HT 108 CA', driver: 'Marcus Reed', capacity: '40 seats', route: 'R-08 · Central', status: 'Delayed' },
    { id: 'BUS-112', plate: 'HT 112 CA', driver: 'Luis Santos', capacity: '36 seats', route: 'R-21 · Airport', status: 'On route' },
    { id: 'BUS-101', plate: 'HT 101 CA', driver: 'Amara Okafor', capacity: '40 seats', route: 'R-12 · Harbor', status: 'On route' },
    { id: 'BUS-103', plate: 'HT 103 CA', driver: 'Oliver James', capacity: '32 seats', route: 'R-05 · Riverside', status: 'On route' },
    { id: 'BUS-105', plate: 'HT 105 CA', driver: 'Unassigned', capacity: '24 seats', route: 'Unassigned', status: 'Available' },
    { id: 'BUS-106', plate: 'HT 106 CA', driver: 'Unassigned', capacity: '40 seats', route: 'Unassigned', status: 'Maintenance' },
    { id: 'BUS-110', plate: 'HT 110 CA', driver: 'Unassigned', capacity: '32 seats', route: 'Unassigned', status: 'Available' },
  ]

  return (
    <ProviderLayout title="Manage buses" breadcrumb="Transportation">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Manage buses</h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage fleet availability, driver assignments and vehicle records.
            </p>
          </div>
          <div className="flex items-center space-x-2.5">
            <button className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs">
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export fleet</span>
            </button>
            <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
              <Plus className="w-3.5 h-3.5" />
              <span>Add bus</span>
            </button>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Total vehicles</span>
              <Bus className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">24</div>
            <div className="text-[11px] text-blue-600 mt-1 font-medium">All vehicles registered</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">On route</span>
              <RouteIcon className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">21</div>
            <div className="text-[11px] text-slate-500 mt-1">Across 12 active routes</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Available</span>
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">2</div>
            <div className="text-[11px] text-slate-500 mt-1">Ready at Harbor depot</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">In maintenance</span>
              <Wrench className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">1</div>
            <div className="text-[11px] text-amber-600 mt-1 font-medium">BUS-106 · Due back 3 Nov</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search bus ID, plate or driver"
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center space-x-2">
            <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>All routes</option>
              <option>R-12 · Harbor</option>
              <option>R-08 · Central</option>
              <option>R-21 · Airport</option>
            </select>

            <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>All statuses</option>
              <option>On route</option>
              <option>Delayed</option>
              <option>Available</option>
              <option>Maintenance</option>
            </select>

            <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>Vehicle type</option>
              <option>Standard Bus</option>
              <option>Shuttle</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Fleet register</h2>
            <span className="text-xs font-semibold text-blue-600">24 vehicles</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="py-3 px-4 font-semibold">Bus ID</th>
                  <th className="py-3 px-4 font-semibold">License plate</th>
                  <th className="py-3 px-4 font-semibold">Assigned driver</th>
                  <th className="py-3 px-4 font-semibold">Capacity</th>
                  <th className="py-3 px-4 font-semibold">Route</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {buses.map((bus, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{bus.id}</td>
                    <td className="py-3 px-4 text-slate-600">{bus.plate}</td>
                    <td className="py-3 px-4 text-slate-800 font-medium">{bus.driver}</td>
                    <td className="py-3 px-4 text-slate-500">{bus.capacity}</td>
                    <td className="py-3 px-4 text-slate-600">{bus.route}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                          bus.status === 'On route'
                            ? 'bg-emerald-50 text-emerald-600'
                            : bus.status === 'Delayed'
                            ? 'bg-amber-50 text-amber-600'
                            : bus.status === 'Available'
                            ? 'bg-sky-50 text-sky-600'
                            : 'bg-orange-50 text-orange-600'
                        }`}
                      >
                        {bus.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button className="text-slate-500 hover:text-blue-600 text-xs font-semibold">
                        Edit →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div>Showing 1-8 of 24 records</div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <span>8 per page</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
              <div className="flex items-center space-x-1">
                <button className="px-2.5 py-1 border border-slate-200 rounded text-slate-600 hover:bg-slate-50 font-medium">
                  Previous
                </button>
                <button className="px-2.5 py-1 border border-slate-200 rounded text-slate-600 hover:bg-slate-50 font-medium">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

