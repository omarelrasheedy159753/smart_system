import React, { useState } from 'react'
import ProviderLayout from '../layouts/ProviderLayout'
import { Plus, Search, MapPin, Download, Edit3, ArrowRight } from 'lucide-react'

export default function RoutesAndTimetables() {
  const [selectedRoute, setSelectedRoute] = useState('R-12')

  const routes = [
    { id: 'R-12', name: 'Harbor loop', stops: '8 stops · 2 buses · Every 15 min', status: 'Active' },
    { id: 'R-08', name: 'Central line', stops: '12 stops · 3 buses · Every 10 min', status: 'Delayed' },
    { id: 'R-21', name: 'Airport express', stops: '5 stops · 2 buses · Every 30 min', status: 'Active' },
    { id: 'R-05', name: 'Riverside connector', stops: '9 stops · 2 buses · Every 20 min', status: 'Active' },
    { id: 'R-16', name: 'Westside local', stops: '10 stops · 2 buses · Every 20 min', status: 'Active' },
  ]

  const stopsList = [
    'Harbor Depot',
    'North Harbor Square',
    'Willow Street',
    'Central Library',
    'City Hall',
    'Riverside Center',
  ]

  return (
    <ProviderLayout title="Routes" breadcrumb="Transportation">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Routes & timetables</h1>
            <p className="text-xs text-slate-500 mt-1">
              Connect stops, assign vehicles and maintain reliable schedules.
            </p>
          </div>
          <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
            <Plus className="w-3.5 h-3.5" />
            <span>Add route</span>
          </button>
        </div>

        {/* Two Columns Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Routes List (1 col) */}
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-4 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">Routes</h2>
              <span className="text-xs font-semibold text-emerald-600">12 active</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search routes"
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="space-y-2.5">
              {routes.map((r) => {
                const isSelected = selectedRoute === r.id
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRoute(r.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/20 shadow-2xs'
                        : 'border-slate-200/80 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{r.id}</span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                          r.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-amber-50 text-amber-600'
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 mt-1">{r.name}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{r.stops}</div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right Route Detail (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header Detail Card */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="text-base font-bold text-slate-900">R-12 · Harbor loop</h2>
                <button className="text-xs text-blue-600 font-semibold hover:underline flex items-center space-x-1">
                  <span>Edit route</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3 Metric blocks */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Service hours</div>
                  <div className="font-semibold text-slate-900 mt-1">06:00–22:00</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Frequency</div>
                  <div className="font-semibold text-slate-900 mt-1">Every 15 minutes</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Assigned vehicles</div>
                  <div className="font-semibold text-slate-900 mt-1">BUS-104, BUS-101</div>
                </div>
              </div>

              {/* Stops Chain */}
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">Stops along this route</div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {stopsList.map((stop, i) => (
                    <React.Fragment key={i}>
                      <div className="flex items-center space-x-1 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-md text-slate-700 font-medium text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                        <span>{stop}</span>
                      </div>
                      {i < stopsList.length - 1 && <span className="text-slate-300">›</span>}
                    </React.Fragment>
                  ))}
                  <span className="text-[11px] text-blue-600 font-medium cursor-pointer hover:underline">
                    + 2 more stops · View all
                  </span>
                </div>
              </div>

              {/* Simulated Map */}
              <div className="h-44 rounded-xl border border-slate-200 map-grid relative overflow-hidden flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <path
                    d="M 80 120 L 220 120 L 220 40 L 380 40"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="absolute left-[72px] top-[110px] w-5 h-5 bg-blue-600 rounded-full border-2 border-white shadow flex items-center justify-center text-white">
                  <MapPin className="w-3 h-3" />
                </div>
                <div className="absolute left-[370px] top-[30px] w-5 h-5 bg-emerald-600 rounded-full border-2 border-white shadow flex items-center justify-center text-white">
                  <MapPin className="w-3 h-3" />
                </div>
                <div className="absolute bottom-2 left-3 bg-white/90 px-2 py-0.5 rounded text-[10px] font-medium text-slate-600 shadow-2xs">
                  500 m
                </div>
              </div>
            </div>

            {/* Weekday Timetable */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Weekday timetable</h3>
                <button className="text-xs text-blue-600 font-semibold hover:underline flex items-center space-x-1">
                  <Download className="w-3.5 h-3.5" />
                  <span>Download timetable</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold">
                      <th className="py-2.5 px-3">Departure</th>
                      <th className="py-2.5 px-3">Harbor Depot</th>
                      <th className="py-2.5 px-3">Willow Street</th>
                      <th className="py-2.5 px-3">City Hall</th>
                      <th className="py-2.5 px-3">Vehicle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">Trip 01</td>
                      <td className="py-2.5 px-3">06:00</td>
                      <td className="py-2.5 px-3">06:12</td>
                      <td className="py-2.5 px-3">06:25</td>
                      <td className="py-2.5 px-3 font-medium text-blue-600">BUS-104</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">Trip 02</td>
                      <td className="py-2.5 px-3">06:15</td>
                      <td className="py-2.5 px-3">06:27</td>
                      <td className="py-2.5 px-3">06:40</td>
                      <td className="py-2.5 px-3 font-medium text-blue-600">BUS-101</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">Trip 03</td>
                      <td className="py-2.5 px-3">06:30</td>
                      <td className="py-2.5 px-3">06:42</td>
                      <td className="py-2.5 px-3">06:55</td>
                      <td className="py-2.5 px-3 font-medium text-blue-600">BUS-104</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">Trip 04</td>
                      <td className="py-2.5 px-3">06:45</td>
                      <td className="py-2.5 px-3">06:57</td>
                      <td className="py-2.5 px-3">07:10</td>
                      <td className="py-2.5 px-3 font-medium text-blue-600">BUS-101</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="pt-2 text-[11px] text-slate-400">
                Repeats every 15 minutes until 22:00 · Effective 1 Nov 2026
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

