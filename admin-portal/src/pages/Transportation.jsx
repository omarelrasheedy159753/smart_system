import React, { useState } from 'react'
import AdminLayout from '../layouts/AdminLayout'
import { 
  Bus, 
  MapPin, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  TrendingUp, 
  Radio, 
  Download, 
  Layers, 
  ChevronRight,
  ShieldCheck,
  Send
} from 'lucide-react'

export default function Transportation() {
  const [selectedRoute, setSelectedRoute] = useState('Route 24')
  const [alertSent, setAlertSent] = useState(false)

  const routes = [
    {
      id: '24',
      name: 'Route 24',
      dest: 'Central Station ➔ Riverside',
      operator: 'Brookfield Transit',
      fleet: '12 / 12 buses',
      adherence: '96.4%',
      status: 'On time',
      statusClass: 'bg-emerald-50 text-emerald-700'
    },
    {
      id: '12',
      name: 'Route 12',
      dest: 'Northside ➔ Central Park',
      operator: 'Harbor Transit Co.',
      fleet: '10 / 10 buses',
      adherence: '94.8%',
      status: 'On time',
      statusClass: 'bg-emerald-50 text-emerald-700'
    },
    {
      id: '08',
      name: 'Route 08',
      dest: 'University Express',
      operator: 'Harbor Transit Co.',
      fleet: '8 / 10 buses',
      adherence: '81.2%',
      status: 'Delayed 12m',
      statusClass: 'bg-amber-50 text-amber-700'
    },
    {
      id: '15',
      name: 'Route 15',
      dest: 'West End ➔ Civic Center',
      operator: 'Metro Express',
      fleet: '6 / 6 buses',
      adherence: '97.5%',
      status: 'On time',
      statusClass: 'bg-emerald-50 text-emerald-700'
    },
    {
      id: '03',
      name: 'Route 03',
      dest: 'Riverton Harbor ➔ Downtown',
      operator: 'Brookfield Transit',
      fleet: '6 / 8 buses',
      adherence: '93.1%',
      status: 'On time',
      statusClass: 'bg-emerald-50 text-emerald-700'
    }
  ]

  const handleBroadcast = () => {
    setAlertSent(true)
    setTimeout(() => setAlertSent(false), 4000)
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Transportation</h1>
            <p className="text-sm text-slate-500 mt-1">
              Monitor municipal transit network, route adherence, and active transit provider fleets.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm">
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Transit logs</span>
            </button>
            <button 
              onClick={handleBroadcast}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Broadcast network alert</span>
            </button>
          </div>
        </div>

        {alertSent && (
          <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-lg text-xs font-semibold flex items-center justify-between">
            <span>Network bulletin broadcasted successfully to all commuter apps and stop digital signboards!</span>
            <button onClick={() => setAlertSent(false)} className="text-blue-700 hover:text-blue-900 font-bold">✕</button>
          </div>
        )}

        {/* 4 Fleet Overview Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Active Fleet</span>
              <Bus className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">42 / 46</div>
            <div className="text-[11px] text-emerald-600 font-medium mt-0.5">91.3% operational capacity</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Schedule Adherence</span>
              <Clock className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">94.2%</div>
            <div className="text-[11px] text-slate-500 mt-0.5">↑ 1.4% vs last week</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Active Delays</span>
              <AlertTriangle className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">02</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Route 08 & Route 03</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Active Detours</span>
              <Radio className="w-4 h-4 text-rose-500" />
            </div>
            <div className="text-2xl font-bold text-rose-600 mt-1">01</div>
            <div className="text-[11px] text-slate-500 mt-0.5">University Rd construction</div>
          </div>
        </div>

        {/* Live Network Alert Banner */}
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold text-amber-900 block mb-0.5">
              Active Network Notice: Route 08 Detour in Effect
            </span>
            <p className="text-amber-800">
              Road resurfacing on University Road between Elm and Oak Street. Buses rerouted via Highland Blvd with an estimated 10–12 minute delay. All other lines running normally.
            </p>
          </div>
        </div>

        {/* Main Grid: Interactive Transit Map + Route Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Map Section (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-blue-600 animate-pulse" />
                <h3 className="font-semibold text-slate-800 text-xs">Live GPS Network Fleet Tracker</h3>
              </div>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-slate-500">Updates every 15s</span>
              </div>
            </div>

            {/* Simulated Live Grid Map */}
            <div className="relative flex-1 min-h-[400px] bg-[#f0f4f8] rounded-xl border border-slate-200 overflow-hidden p-4">
              {/* City Zones */}
              <div className="grid grid-cols-3 grid-rows-3 gap-4 h-full opacity-60">
                <div className="border border-slate-300 bg-white/70 rounded-lg p-2 text-[10px] font-bold text-slate-400">NORTHSIDE</div>
                <div className="border border-emerald-300 bg-emerald-100/50 rounded-lg flex items-center justify-center text-xs font-bold text-emerald-800">CENTRAL PARK</div>
                <div className="border border-slate-300 bg-white/70 rounded-lg p-2 text-[10px] font-bold text-slate-400">EAST END</div>
                <div className="border border-slate-300 bg-white/70 rounded-lg p-2 text-[10px] font-bold text-slate-400">WEST END</div>
                <div className="border border-blue-300 bg-blue-100/40 rounded-lg flex items-center justify-center text-xs font-bold text-blue-800">CITY HALL & DOWNTOWN</div>
                <div className="border border-sky-300 bg-sky-100/50 rounded-lg flex items-center justify-center text-xs font-bold text-sky-800">RIVERSIDE</div>
                <div className="border border-slate-300 bg-white/70 rounded-lg p-2 text-[10px] font-bold text-slate-400">SOUTH STATION</div>
                <div className="border border-indigo-300 bg-indigo-100/50 rounded-lg flex items-center justify-center text-xs font-bold text-indigo-800">CENTRAL TERMINAL</div>
                <div className="border border-slate-300 bg-white/70 rounded-lg p-2 text-[10px] font-bold text-slate-400">HARBOR DEPOT</div>
              </div>

              {/* Transit Blue Route Path Vector Line */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                {/* Route 24 Line */}
                <path
                  d="M 120 320 L 420 320 L 420 180 L 580 180"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Route 12 Line */}
                <path
                  d="M 120 80 L 320 80 L 320 250"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="4"
                  strokeDasharray="6,6"
                  strokeLinecap="round"
                />
              </svg>

              {/* Live Bus Markers */}
              <div className="absolute top-[165px] left-[405px] -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white p-1.5 rounded-full shadow-lg ring-4 ring-blue-300 flex items-center justify-center">
                <Bus className="w-3.5 h-3.5" />
              </div>
              <div className="absolute top-[135px] left-[390px] bg-white px-2 py-0.5 rounded shadow text-[10px] font-bold text-blue-700">
                Bus RV-2406 (Route 24)
              </div>

              <div className="absolute top-[70px] left-[305px] -translate-x-1/2 -translate-y-1/2 bg-emerald-600 text-white p-1.5 rounded-full shadow-lg ring-4 ring-emerald-300 flex items-center justify-center">
                <Bus className="w-3.5 h-3.5" />
              </div>
              <div className="absolute top-[40px] left-[290px] bg-white px-2 py-0.5 rounded shadow text-[10px] font-bold text-emerald-700">
                Bus NS-1204 (Route 12)
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-blue-600 rounded"></span> Route 24 Primary Trunk
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-1 bg-emerald-600 rounded"></span> Route 12 North Connector
                </span>
              </div>
              <span className="font-semibold text-slate-700">Active tracking: 42 vehicles</span>
            </div>
          </div>

          {/* Route Table & Performance (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 space-y-4 flex flex-col">
            <h3 className="font-semibold text-slate-800 text-sm">Active Bus Routes</h3>

            <div className="space-y-2.5 overflow-y-auto max-h-[460px]">
              {routes.map((r) => (
                <div 
                  key={r.id}
                  onClick={() => setSelectedRoute(r.name)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    selectedRoute === r.name
                      ? 'border-blue-500 bg-blue-50/40 shadow-xs'
                      : 'border-slate-200/70 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                          {r.id}
                        </span>
                        <span className="font-bold text-slate-900 text-xs">{r.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">{r.dest}</div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${r.statusClass}`}>
                      {r.status}
                    </span>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <div>Operator: <span className="text-slate-800 font-medium">{r.operator}</span></div>
                    <div>Adherence: <span className="font-semibold text-emerald-600">{r.adherence}</span></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Operator Safety Note */}
            <div className="mt-auto p-3 bg-slate-50 rounded-xl border border-slate-200/60 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-slate-800 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Municipal Transit Compliance</span>
              </div>
              <p className="text-[11px] text-slate-500">
                All 3 operating transit partners hold valid municipal licensing, GPS telemetry compliance, and daily safety pre-checks.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

