import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  Calendar, 
  Search, 
  Filter, 
  Download, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react'

export default function ServiceRequests() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const bookings = [
    {
      id: '#BK-2087',
      service: 'Garden maintenance',
      citizen: 'Sarah Chen',
      provider: 'GreenWorks Services',
      date: '03 Nov · 10:00',
      status: 'Scheduled',
      statusBadge: 'bg-blue-50 text-blue-700',
      dotColor: 'bg-blue-500'
    },
    {
      id: '#BK-2086',
      service: 'Electrical inspection',
      citizen: 'James Wilson',
      provider: 'BrightSpark Electric',
      date: '03 Nov · 09:00',
      status: 'Scheduled',
      statusBadge: 'bg-blue-50 text-blue-700',
      dotColor: 'bg-blue-500'
    },
    {
      id: '#BK-2085',
      service: 'Kitchen drain repair',
      citizen: 'Emma Davis',
      provider: 'ClearFlow Plumbing',
      date: '02 Nov · 14:00',
      status: 'Pending',
      statusBadge: 'bg-amber-50 text-amber-700',
      dotColor: 'bg-amber-500'
    },
    {
      id: '#BK-2084',
      service: 'Home deep cleaning',
      citizen: 'Michael Brooks',
      provider: 'CleanCity Collective',
      date: '02 Nov · 11:00',
      status: 'In progress',
      statusBadge: 'bg-indigo-50 text-indigo-700',
      dotColor: 'bg-indigo-500'
    },
    {
      id: '#BK-2083',
      service: 'Yard waste collection',
      citizen: 'Sarah Chen',
      provider: 'GreenWorks Services',
      date: '02 Nov · 08:00',
      status: 'Completed',
      statusBadge: 'bg-emerald-50 text-emerald-700',
      dotColor: 'bg-emerald-500'
    },
    {
      id: '#BK-2082',
      service: 'Door & lock repair',
      citizen: 'Daniel Kim',
      provider: 'HandyHome Repairs',
      date: '02 Nov · 10:00',
      status: 'In progress',
      statusBadge: 'bg-indigo-50 text-indigo-700',
      dotColor: 'bg-indigo-500'
    },
    {
      id: '#BK-2079',
      service: 'Landscaping & planting',
      citizen: 'Aisha Patel',
      provider: 'GreenWorks Services',
      date: '02 Nov · 09:00',
      status: 'In progress',
      statusBadge: 'bg-indigo-50 text-indigo-700',
      dotColor: 'bg-indigo-500'
    },
    {
      id: '#BK-2078',
      service: 'Lighting installation',
      citizen: 'Olivia Garcia',
      provider: 'BrightSpark Electric',
      date: '01 Nov · 13:00',
      status: 'Completed',
      statusBadge: 'bg-emerald-50 text-emerald-700',
      dotColor: 'bg-emerald-500'
    }
  ]

  const filtered = bookings.filter(b => 
    b.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.citizen.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.provider.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Service requests</h1>
            <p className="text-sm text-slate-500 mt-1">
              Track bookings from the first request to a job well done.
            </p>
          </div>
          <button className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm self-start sm:self-auto">
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export bookings</span>
          </button>
        </div>

        {/* Requests Table Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Card Top / Header */}
          <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-800">All bookings</h2>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="font-semibold text-slate-800">326 active requests</span>
              <div className="w-px h-3 bg-slate-200"></div>
              <span><strong className="text-blue-600">84</strong> scheduled today</span>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="px-5 border-b border-slate-200/80 flex items-center gap-6 text-xs font-medium overflow-x-auto">
            <button 
              onClick={() => setActiveTab('all')}
              className={`py-3 border-b-2 whitespace-nowrap transition-colors ${activeTab === 'all' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              All bookings · 1,284
            </button>
            <button 
              onClick={() => setActiveTab('pending')}
              className={`py-3 border-b-2 whitespace-nowrap transition-colors ${activeTab === 'pending' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Pending · 42
            </button>
            <button 
              onClick={() => setActiveTab('scheduled')}
              className={`py-3 border-b-2 whitespace-nowrap transition-colors ${activeTab === 'scheduled' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Scheduled · 198
            </button>
            <button 
              onClick={() => setActiveTab('in_progress')}
              className={`py-3 border-b-2 whitespace-nowrap transition-colors ${activeTab === 'in_progress' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              In progress · 86
            </button>
            <button 
              onClick={() => setActiveTab('completed')}
              className={`py-3 border-b-2 whitespace-nowrap transition-colors ${activeTab === 'completed' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Completed · 958
            </button>
          </div>

          {/* Search & Filter Bar */}
          <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search booking, citizen or provider..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>All providers</option>
                <option>GreenWorks Services</option>
                <option>BrightSpark Electric</option>
                <option>ClearFlow Plumbing</option>
                <option>CleanCity Collective</option>
              </select>
              <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>All statuses</option>
                <option>Scheduled</option>
                <option>In progress</option>
                <option>Completed</option>
                <option>Pending</option>
              </select>
              <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>This month</option>
                <option>Today</option>
                <option>This week</option>
              </select>
            </div>
          </div>

          {/* Bookings Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                <tr>
                  <th className="py-3 px-5">Booking / Service</th>
                  <th className="py-3 px-5">Citizen</th>
                  <th className="py-3 px-5">Provider</th>
                  <th className="py-3 px-5">Scheduled Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-mono font-semibold text-slate-900">{b.id}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{b.service}</div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-800 font-medium">
                      {b.citizen}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-medium">
                      {b.provider}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-medium">
                      {b.date}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${b.statusBadge}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${b.dotColor}`}></span>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer">
                        <span>View Details</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div>
              Showing <span className="font-semibold text-slate-800">1–8</span> of <span className="font-semibold text-slate-800">1,284</span> bookings
            </div>
            <div className="flex items-center gap-1">
              <button className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium disabled:opacity-50">
                Previous
              </button>
              <button className="w-8 h-8 rounded-lg bg-blue-600 text-white font-semibold flex items-center justify-center shadow-xs">
                1
              </button>
              <button className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium flex items-center justify-center">
                2
              </button>
              <button className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium flex items-center justify-center">
                3
              </button>
              <span className="px-1 text-slate-400">...</span>
              <button className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 font-medium">
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

