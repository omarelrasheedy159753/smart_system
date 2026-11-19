import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  Users, 
  Search, 
  Filter, 
  Download, 
  ArrowUpRight, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  MoreHorizontal 
} from 'lucide-react'

export default function CitizensDirectory() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const citizens = [
    {
      id: 'CZN-001284',
      name: 'Sarah Chen',
      email: 'sarah.chen@email.com',
      phone: '+1 (555) 019-2834',
      district: 'Riverside',
      registered: '14 Jan 2025',
      status: 'Active',
      verified: true,
      initials: 'SC',
      bgColor: 'bg-indigo-100 text-indigo-700'
    },
    {
      id: 'CZN-001285',
      name: 'James Wilson',
      email: 'j.wilson@email.com',
      phone: '+1 (555) 018-9921',
      district: 'Downtown',
      registered: '18 Jan 2025',
      status: 'Active',
      verified: true,
      initials: 'JW',
      bgColor: 'bg-emerald-100 text-emerald-700'
    },
    {
      id: 'CZN-001286',
      name: 'Aisha Patel',
      email: 'aisha.p@email.com',
      phone: '+1 (555) 014-7742',
      district: 'Northside',
      registered: '22 Jan 2025',
      status: 'Active',
      verified: true,
      initials: 'AP',
      bgColor: 'bg-purple-100 text-purple-700'
    },
    {
      id: 'CZN-001287',
      name: 'Michael Brooks',
      email: 'm.brooks@email.com',
      phone: '+1 (555) 012-3390',
      district: 'West End',
      registered: '03 Feb 2025',
      status: 'Active',
      verified: true,
      initials: 'MB',
      bgColor: 'bg-blue-100 text-blue-700'
    },
    {
      id: 'CZN-001288',
      name: 'Emma Davis',
      email: 'emma.d@email.com',
      phone: '+1 (555) 017-8812',
      district: 'East Village',
      registered: '11 Feb 2025',
      status: 'Active',
      verified: true,
      initials: 'ED',
      bgColor: 'bg-pink-100 text-pink-700'
    },
    {
      id: 'CZN-001289',
      name: 'Daniel Kim',
      email: 'daniel.kim@email.com',
      phone: '+1 (555) 016-5541',
      district: 'Riverside',
      registered: '24 Feb 2025',
      status: 'Active',
      verified: true,
      initials: 'DK',
      bgColor: 'bg-amber-100 text-amber-700'
    }
  ]

  const filtered = citizens.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Citizens</h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage registered residents, track their verifications and activity history.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/citizens/approvals"
              className="px-3.5 py-2 bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Pending Approvals (24)</span>
            </Link>
            <button className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm">
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export directory</span>
            </button>
          </div>
        </div>

        {/* Directory Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Card Top / Subheader */}
          <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-slate-800">Citizen directory</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                12,486 citizens
              </span>
            </div>
            <div className="flex items-center gap-6 text-xs text-slate-500">
              <div>
                <span className="font-semibold text-slate-700">94%</span> verified residents
              </div>
              <div className="w-px h-3 bg-slate-200"></div>
              <div>
                <span className="font-semibold text-emerald-600">1,842</span> active this week
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="px-5 border-b border-slate-200/80 flex items-center gap-6 text-xs font-medium">
            <button 
              onClick={() => setActiveTab('all')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'all' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              All citizens
            </button>
            <button 
              onClick={() => setActiveTab('verified')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'verified' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Verified
            </button>
            <button 
              onClick={() => setActiveTab('pending')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'pending' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Pending verification
            </button>
            <button 
              onClick={() => setActiveTab('suspended')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'suspended' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Suspended
            </button>
          </div>

          {/* Search & Selectors */}
          <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search citizen by name, email or ID..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>All districts</option>
                <option>Riverside</option>
                <option>Downtown</option>
                <option>Northside</option>
                <option>West End</option>
              </select>
              <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>All statuses</option>
                <option>Active</option>
                <option>Pending</option>
              </select>
              <button className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Citizens Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                <tr>
                  <th className="py-3 px-5">Citizen</th>
                  <th className="py-3 px-5">District</th>
                  <th className="py-3 px-5">Email & Phone</th>
                  <th className="py-3 px-5">Registration Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full font-bold flex items-center justify-center text-xs ${c.bgColor}`}>
                          {c.initials}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            <span>{c.name}</span>
                            {c.verified && (
                              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" title="Verified Citizen" />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">{c.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-medium">
                      {c.district}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="text-slate-700">{c.email}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{c.phone}</div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-medium">
                      {c.registered}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        to={`/citizens/${c.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        <span>View Profile</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div>
              Showing <span className="font-semibold text-slate-800">1–6</span> of <span className="font-semibold text-slate-800">12,486</span> citizens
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

