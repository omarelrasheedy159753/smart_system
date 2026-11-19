import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  AlertTriangle, 
  MapPin, 
  Search, 
  Filter, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  ShieldAlert, 
  Layers, 
  Navigation,
  Download
} from 'lucide-react'

export default function CityIssues() {
  const [searchTerm, setSearchTerm] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All')

  const issues = [
    {
      id: 'ISS-1042',
      title: 'Pothole on Maple Avenue',
      category: 'Roads & Infrastructure',
      district: 'Riverside',
      address: '442 Maple Avenue, Riverside',
      reportedBy: 'Sarah Chen',
      reportedAt: 'Today, 08:30',
      priority: 'High',
      priorityBadge: 'bg-rose-50 text-rose-700 border-rose-200',
      status: 'In progress',
      assignedTo: 'Public Works Division',
      pinNum: 1,
      mapX: '38%',
      mapY: '54%'
    },
    {
      id: 'ISS-1041',
      title: 'Streetlight outage at 5th & Oak',
      category: 'Electrical & Lighting',
      district: 'Downtown',
      address: '5th Ave & Oak Street',
      reportedBy: 'James Wilson',
      reportedAt: 'Today, 07:15',
      priority: 'Medium',
      priorityBadge: 'bg-amber-50 text-amber-700 border-amber-200',
      status: 'Under review',
      assignedTo: 'Electrical Utilities',
      pinNum: 2,
      mapX: '52%',
      mapY: '62%'
    },
    {
      id: 'ISS-1040',
      title: 'Illegal dumping near River Park',
      category: 'Sanitation',
      district: 'Riverside',
      address: 'Riverside Park North Entrance',
      reportedBy: 'Aisha Patel',
      reportedAt: 'Yesterday, 19:40',
      priority: 'High',
      priorityBadge: 'bg-rose-50 text-rose-700 border-rose-200',
      status: 'In progress',
      assignedTo: 'Sanitation Department',
      pinNum: 3,
      mapX: '32%',
      mapY: '42%'
    },
    {
      id: 'ISS-1039',
      title: 'Water main leak on Pine Street',
      category: 'Water & Utilities',
      district: 'Northside',
      address: '112 Pine Street, Northside',
      reportedBy: 'Leo Martinez',
      reportedAt: 'Yesterday, 14:10',
      priority: 'Urgent',
      priorityBadge: 'bg-red-100 text-red-800 border-red-300 font-bold',
      status: 'In progress',
      assignedTo: 'Water Works Dept',
      pinNum: 4,
      mapX: '65%',
      mapY: '28%'
    },
    {
      id: 'ISS-1038',
      title: 'Traffic signal malfunction at Central Ave',
      category: 'Traffic Management',
      district: 'Downtown',
      address: 'Central Ave & Market St',
      reportedBy: 'Michael Brooks',
      reportedAt: 'Yesterday, 11:30',
      priority: 'Urgent',
      priorityBadge: 'bg-red-100 text-red-800 border-red-300 font-bold',
      status: 'Under review',
      assignedTo: 'Traffic Operations',
      pinNum: 5,
      mapX: '58%',
      mapY: '48%'
    },
    {
      id: 'ISS-1037',
      title: 'Damaged park bench & playground graffiti',
      category: 'Parks & Recreation',
      district: 'West End',
      address: 'Highland Community Park',
      reportedBy: 'Emma Davis',
      reportedAt: '01 Nov, 16:20',
      priority: 'Low',
      priorityBadge: 'bg-slate-100 text-slate-700 border-slate-200',
      status: 'New',
      assignedTo: 'Parks & Grounds',
      pinNum: 6,
      mapX: '22%',
      mapY: '68%'
    }
  ]

  const filtered = issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          issue.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          issue.district.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPriority = priorityFilter === 'All' || issue.priority === priorityFilter
    return matchesSearch && matchesPriority
  })

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">City issues</h1>
            <p className="text-sm text-slate-500 mt-1">
              Review, assign, and track reported neighborhood incidents across Brookfield.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm">
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export issues</span>
            </button>
            <button className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm">
              <Layers className="w-3.5 h-3.5" />
              <span>Assign dispatch</span>
            </button>
          </div>
        </div>

        {/* 4 Overview Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-rose-200/80 p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wider">Unresolved</span>
            <div className="text-2xl font-bold text-rose-700 mt-1">47</div>
            <div className="text-[11px] text-slate-500 mt-0.5">12 high priority</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">In progress</span>
            <div className="text-2xl font-bold text-blue-600 mt-1">22</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Crews dispatched</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Under review</span>
            <div className="text-2xl font-bold text-amber-600 mt-1">15</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Pending triage</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Resolved this week</span>
            <div className="text-2xl font-bold text-emerald-600 mt-1">38</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">Avg turnaround 18 hrs</div>
          </div>
        </div>

        {/* Main Content: Split Grid with Issues List and Incident Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Issues List (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
            {/* Filter Bar */}
            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter issues by title, ID or district..."
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select 
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none"
                >
                  <option value="All">All priorities</option>
                  <option value="Urgent">Urgent</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            {/* Incident Rows */}
            <div className="divide-y divide-slate-100 overflow-y-auto max-h-[620px]">
              {filtered.map((item) => (
                <div key={item.id} className="p-4 hover:bg-slate-50/70 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                          {item.pinNum}
                        </span>
                        <span className="font-mono text-slate-400 font-semibold text-xs">#{item.id}</span>
                        <Link
                          to={`/city-issues/${item.id}`}
                          className="font-bold text-slate-900 text-xs hover:text-blue-600 transition-colors"
                        >
                          {item.title}
                        </Link>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{item.address}</span>
                        </span>
                        <span>•</span>
                        <span>By {item.reportedBy}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${item.priorityBadge}`}>
                        {item.priority}
                      </span>
                      <span className="text-[10px] text-slate-400">{item.reportedAt}</span>
                    </div>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-slate-600 text-[11px]">
                      <span className="text-slate-400">Assigned:</span>
                      <span className="font-semibold text-slate-700">{item.assignedTo}</span>
                    </div>
                    <Link
                      to={`/city-issues/${item.id}`}
                      className="text-blue-600 hover:text-blue-700 font-semibold text-[11px] flex items-center gap-1"
                    >
                      <span>View details</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Interactive City Incident Map (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-blue-600" />
                <h3 className="font-semibold text-slate-800 text-xs">Geographic Incident Map</h3>
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                Live GIS Feed
              </span>
            </div>

            {/* Interactive Vector / Canvas City Map */}
            <div className="relative flex-1 min-h-[460px] bg-[#eef3f7] rounded-xl border border-slate-200 overflow-hidden select-none">
              {/* Grid Roads and Zones */}
              <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 gap-3 p-4 opacity-50">
                <div className="border border-slate-300/80 bg-white/70 rounded-lg flex items-start p-1.5 text-[9px] font-bold text-slate-400">NORTHSIDE</div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg"></div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg"></div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg flex items-start p-1.5 text-[9px] font-bold text-slate-400">EAST END</div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg"></div>
                <div className="border border-slate-300/80 bg-emerald-100/60 rounded-lg flex items-center justify-center text-[10px] font-bold text-emerald-700">CENTRAL PARK</div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg"></div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg"></div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg flex items-start p-1.5 text-[9px] font-bold text-slate-400">WEST END</div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg flex items-center justify-center text-[10px] font-bold text-blue-800">DOWNTOWN</div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg"></div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg"></div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg"></div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg flex items-start p-1.5 text-[9px] font-bold text-slate-400">RIVERSIDE</div>
                <div className="border border-slate-300/80 bg-white/70 rounded-lg"></div>
                <div className="border border-slate-300/80 bg-blue-100/50 rounded-lg flex items-center justify-center text-[10px] font-bold text-sky-700">RIVERTON HARBOR</div>
              </div>

              {/* River Line */}
              <div className="absolute top-0 bottom-0 right-10 w-8 bg-sky-200/70 border-x border-sky-300/60 flex items-center justify-center">
                <span className="text-[9px] font-mono font-bold text-sky-700 rotate-90 tracking-widest">RIVERTON RIVER</span>
              </div>

              {/* Numbered Incident Pins */}
              {issues.map((pin) => (
                <div
                  key={pin.id}
                  style={{ top: pin.mapY, left: pin.mapX }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer z-10"
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg ring-2 ring-white transition-transform group-hover:scale-125 ${
                    pin.priority === 'Urgent' ? 'bg-red-600' :
                    pin.priority === 'High' ? 'bg-rose-500' :
                    pin.priority === 'Medium' ? 'bg-amber-500' : 'bg-blue-600'
                  }`}>
                    {pin.pinNum}
                  </div>
                  {/* Tooltip on Hover */}
                  <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-900 text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-xl whitespace-nowrap z-20">
                    <div className="font-semibold">{pin.title}</div>
                    <div className="text-[10px] text-slate-400">{pin.address}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 px-1">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600"></span> Urgent
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> High
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Medium
                </span>
              </div>
              <span className="font-mono text-[10px]">Brookfield GIS v3.4</span>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

