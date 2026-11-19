import { useState } from 'react';
import CitizenLayout from '../layouts/CitizenLayout';
import { Star, ArrowRight, Clock, ExternalLink } from 'lucide-react';

const routes = [
  {
    num: '24', name: 'Riverside Line', from: 'Central Station', to: 'Riverside',
    via: 'Market St • City Hall • Central Park', freq: 'Every 12 min', status: 'On time',
    statusColor: 'text-green-600', statusBg: 'bg-green-50 border-green-200',
    color: 'bg-green-100 text-green-700',
  },
  {
    num: '12', name: 'Northside Line', from: 'Central Station', to: 'Northside',
    via: 'Central Park • Oak Ave • Northside Mall', freq: 'Every 15 min', status: 'On time',
    statusColor: 'text-green-600', statusBg: 'bg-green-50 border-green-200',
    color: 'bg-blue-100 text-blue-700',
  },
  {
    num: '08', name: 'University Express', from: 'City Hall', to: 'University Campus',
    via: 'Central Station • Library • University Rd', freq: 'Every 10 min', status: 'Minor delays',
    statusColor: 'text-amber-600', statusBg: 'bg-amber-50 border-amber-200',
    color: 'bg-amber-100 text-amber-700',
  },
  {
    num: '36', name: 'Riverside East', from: 'Riverside', to: 'East Quarter',
    via: 'Docklands • River Park • East Gate', freq: 'Every 20 min', status: 'On time',
    statusColor: 'text-green-600', statusBg: 'bg-green-50 border-green-200',
    color: 'bg-purple-100 text-purple-700',
  },
];

const detailStops = [
  { name: 'Central Station', note: 'Start', time: '', type: 'start' },
  { name: 'Market Street', note: '+4 min', type: 'mid' },
  { name: 'City Hall', note: '+8 min', type: 'mid' },
  { name: 'Central Park', note: '+12 min', type: 'mid' },
  { name: 'Riverside', note: 'End', type: 'end' },
];

export default function RoutesAndStops() {
  const [active, setActive] = useState(0);
  const route = routes[active];

  return (
    <CitizenLayout title="Routes & Stops">
      <div className="p-6 max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Find your route.</h1>
          <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium bg-green-50 border border-green-200 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            12 routes in service
          </div>
        </div>

        {/* Search */}
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search routes or stops"
            className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
          />
          <select className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none">
            <option>All service types</option>
            <option>Bus</option>
            <option>Express</option>
          </select>
          <select className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 bg-white focus:outline-none">
            <option>Weekday schedule</option>
            <option>Weekend schedule</option>
          </select>
        </div>

        {/* Two column */}
        <div className="grid grid-cols-5 gap-4">
          {/* Routes list */}
          <div className="col-span-2 space-y-2">
            {routes.map((r, i) => (
              <button
                key={r.num}
                onClick={() => setActive(i)}
                className={`w-full text-left bg-white border rounded-xl p-3.5 shadow-sm hover:shadow-md transition-all ${
                  active === i ? 'border-l-4 border-l-blue-500 border-t-gray-100 border-r-gray-100 border-b-gray-100' : 'border-gray-100'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`${r.color} font-bold rounded-md px-2 py-0.5 text-xs`}>{r.num}</span>
                    <span className="font-semibold text-gray-900 text-sm">{r.name}</span>
                  </div>
                  <span className={`text-[11px] font-medium ${r.statusColor} border rounded-full px-2 py-0.5 ${r.statusBg}`}>{r.status}</span>
                </div>
                <p className="text-xs text-gray-500">{r.from} → {r.to}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">via {r.via}</p>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1 text-[11px] text-gray-500">
                    <Clock size={11} />
                    <span>{r.freq}</span>
                  </div>
                  <span className="text-xs text-blue-500 font-medium flex items-center gap-0.5">
                    View route <ArrowRight size={11} />
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Detail panel */}
          <div className="col-span-3 space-y-3">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className={`${route.color} font-bold rounded-md px-2 py-0.5 text-sm`}>{route.num}</span>
                  <h3 className="text-base font-bold text-gray-900">{route.name}</h3>
                </div>
                <button className="text-gray-300 hover:text-yellow-400">
                  <Star size={18} />
                </button>
              </div>
              <p className="text-xs text-gray-500 mb-3">{route.from} → {route.to} • 6.4 km • 24 min</p>

              {/* Mini map */}
              <div className="map-grid rounded-xl overflow-hidden mb-4" style={{ height: 160 }}>
                <div className="relative w-full h-full">
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 160" fill="none">
                    <line x1="40" y1="80" x2="360" y2="80" stroke="#3B82F6" strokeWidth="3" strokeDasharray="8 3" strokeLinecap="round" />
                    {[40, 120, 200, 280, 360].map((x, i) => (
                      <circle key={i} cx={x} cy={80} r={i === 0 || i === 4 ? 8 : 5} fill="white" stroke="#3B82F6" strokeWidth="2.5" />
                    ))}
                  </svg>
                </div>
              </div>

              {/* Stops */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-700 mb-2">Stops along this route</p>
                <div className="space-y-0">
                  {detailStops.map((stop, i) => (
                    <div key={stop.name} className="flex items-center gap-3 py-1.5">
                      <div className="flex flex-col items-center">
                        <div className={`w-3 h-3 rounded-full border-2 ${
                          stop.type === 'start' ? 'bg-green-500 border-green-500' :
                          stop.type === 'end' ? 'bg-blue-500 border-blue-500' :
                          'bg-white border-blue-400'
                        }`}></div>
                        {i < detailStops.length - 1 && <div className="w-0.5 h-4 bg-blue-200"></div>}
                      </div>
                      <div className="flex-1">
                        <span className="text-xs font-medium text-gray-800">{stop.name}</span>
                      </div>
                      <span className="text-[11px] text-gray-400 font-medium">{stop.note}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Schedule */}
              <div className="border-t border-gray-50 pt-3">
                <p className="text-xs font-semibold text-gray-700 mb-2">Schedule</p>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600 font-medium">Mon–Fri</span>
                    <span className="text-gray-500">5:30 AM – 11:30 PM</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600 font-medium">Weekend</span>
                    <span className="text-gray-500">6:00 AM – 10:00 PM</span>
                  </div>
                </div>
                <a href="#" className="inline-flex items-center gap-1 text-xs text-blue-500 hover:underline mt-2 font-medium">
                  Full timetable <ExternalLink size={11} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CitizenLayout>
  );
}
