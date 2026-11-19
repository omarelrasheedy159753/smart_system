import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Download, 
  Search, 
  SlidersHorizontal, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  Info
} from 'lucide-react'

export default function IncomingRequests() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('all')

  const requests = [
    { id: 'REQ-2048', citizen: 'Maya Patel', service: 'Accessible shuttle', received: '02 Nov 2026', location: '18 Willow St', status: 'New', action: true },
    { id: 'REQ-2048-2', displayId: 'REQ-2048', citizen: 'Maya Patel', service: 'Accessible shuttle', received: '02 Nov 2026', location: '18 Willow St', status: 'New', action: true },
    { id: 'REQ-2047', citizen: 'James Wilson', service: 'Group transfer', received: '02 Nov 2026', location: 'Central Library', status: 'New', action: true },
    { id: 'REQ-2045', citizen: 'Noah Thompson', service: 'Community shuttle', received: '01 Nov 2026', location: 'Riverside Center', status: 'In progress', action: false },
    { id: 'REQ-2044', citizen: 'Olivia Chen', service: 'Accessible shuttle', received: '01 Nov 2026', location: '8 Harbor Ave', status: 'Completed', action: false },
    { id: 'REQ-2043', citizen: 'Liam Brooks', service: 'Group transfer', received: '31 Oct 2026', location: 'City Hall', status: 'Completed', action: false },
    { id: 'REQ-2042', citizen: 'Sofia Martinez', service: 'Airport connection', received: '31 Oct 2026', location: 'Union Station', status: 'Completed', action: false },
    { id: 'REQ-2041', citizen: 'Ethan Davis', service: 'Community shuttle', received: '30 Oct 2026', location: 'Westside Clinic', status: 'Completed', action: false },
  ]

  return (
    <ProviderLayout title="Incoming requests" breadcrumb="Services">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Incoming requests</h1>
            <p className="text-xs text-slate-500 mt-1">Review citizen requests and coordinate the next step.</p>
          </div>
          <button className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs">
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export requests</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 text-xs font-medium space-x-6">
          <button
            onClick={() => setTab('all')}
            className={`pb-3 relative transition-colors ${
              tab === 'all' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            All requests <span className="ml-1 text-slate-400">24</span>
            {tab === 'all' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
          </button>
          <button
            onClick={() => setTab('new')}
            className={`pb-3 relative transition-colors ${
              tab === 'new' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            New <span className="ml-1 text-slate-400">12</span>
            {tab === 'new' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
          </button>
          <button
            onClick={() => setTab('pending')}
            className={`pb-3 relative transition-colors ${
              tab === 'pending' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Pending <span className="ml-1 text-slate-400">4</span>
            {tab === 'pending' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
          </button>
          <button
            onClick={() => setTab('scheduled')}
            className={`pb-3 relative transition-colors ${
              tab === 'scheduled' ? 'text-blue-600 font-semibold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Scheduled <span className="ml-1 text-slate-400">8</span>
            {tab === 'scheduled' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search request ID, citizen or location"
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-2xs"
            />
          </div>

          <div className="flex items-center space-x-2">
            <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 shadow-2xs focus:outline-none">
              <option>All services</option>
              <option>Accessible shuttle</option>
              <option>Group transfer</option>
              <option>Community shuttle</option>
              <option>Airport connection</option>
            </select>

            <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 shadow-2xs focus:outline-none">
              <option>All statuses</option>
              <option>New</option>
              <option>In progress</option>
              <option>Completed</option>
            </select>

            <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 shadow-2xs focus:outline-none">
              <option>Date: Last 30 days</option>
              <option>Last 7 days</option>
              <option>Today</option>
            </select>

            <button className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span>More filters</span>
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">All requests</h2>
            <span className="text-xs font-semibold text-blue-600">12 awaiting review</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="py-3 px-4 font-semibold">Request ID</th>
                  <th className="py-3 px-4 font-semibold">Citizen</th>
                  <th className="py-3 px-4 font-semibold">Service</th>
                  <th className="py-3 px-4 font-semibold">Received</th>
                  <th className="py-3 px-4 font-semibold">Location</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Provider action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {requests.map((req, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      <Link to="/services/requests/REQ-2048" className="hover:text-blue-600">
                        {req.displayId || req.id}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-slate-800">{req.citizen}</td>
                    <td className="py-3 px-4 text-slate-600">{req.service}</td>
                    <td className="py-3 px-4 text-slate-500">{req.received}</td>
                    <td className="py-3 px-4 text-slate-600">{req.location}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                          req.status === 'New'
                            ? 'bg-blue-50 text-blue-600'
                            : req.status === 'In progress'
                            ? 'bg-sky-50 text-sky-600'
                            : 'bg-emerald-50 text-emerald-600'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {req.action ? (
                        <div className="inline-flex items-center space-x-2">
                          <button
                            onClick={() => navigate('/services/requests/REQ-2048')}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                          >
                            Accept
                          </button>
                          <button className="text-slate-500 hover:text-rose-600 text-xs px-2 py-1 font-medium transition-colors">
                            Decline
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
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

        {/* Info Target Banner */}
        <div className="p-3 bg-blue-50/60 border border-blue-200/60 rounded-xl flex items-center space-x-2 text-xs text-blue-900">
          <span className="font-semibold text-blue-700">Response target: 2 hours</span>
          <span className="text-blue-800/80">
            · New requests are sorted by received date. Accept a request to schedule and assign your team.
          </span>
        </div>
      </div>
    </ProviderLayout>
  )
}

