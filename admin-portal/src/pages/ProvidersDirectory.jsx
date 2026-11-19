import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  Briefcase, 
  Search, 
  Filter, 
  Download, 
  ArrowUpRight, 
  Star, 
  CheckCircle2, 
  Clock 
} from 'lucide-react'

export default function ProvidersDirectory() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const providers = [
    {
      id: 'GWS-024',
      company: 'GreenWorks Services',
      contact: 'Maya Torres · GWS-024',
      initials: 'GW',
      bgColor: 'bg-emerald-100 text-emerald-700',
      category: 'Home & garden',
      jobs: 186,
      rating: 4.9,
      onTime: '98%',
      status: 'Active'
    },
    {
      id: 'BFT-001',
      company: 'Brookfield Transit',
      contact: 'Daniel Reed · BFT-001',
      initials: 'BT',
      bgColor: 'bg-blue-100 text-blue-700',
      category: 'Transportation',
      jobs: '2,480',
      rating: 4.7,
      onTime: '94%',
      status: 'Active'
    },
    {
      id: 'BSE-038',
      company: 'BrightSpark Electric',
      contact: 'Liam Foster · BSE-038',
      initials: 'BE',
      bgColor: 'bg-amber-100 text-amber-700',
      category: 'Electrical',
      jobs: 142,
      rating: 4.8,
      onTime: '97%',
      status: 'Active'
    },
    {
      id: 'CFP-016',
      company: 'ClearFlow Plumbing',
      contact: 'Nina Lewis · CFP-016',
      initials: 'CP',
      bgColor: 'bg-indigo-100 text-indigo-700',
      category: 'Plumbing',
      jobs: 164,
      rating: 4.8,
      onTime: '96%',
      status: 'Active'
    },
    {
      id: 'CCC-042',
      company: 'CleanCity Collective',
      contact: 'Ethan Park · CCC-042',
      initials: 'CC',
      bgColor: 'bg-teal-100 text-teal-700',
      category: 'Cleaning',
      jobs: 219,
      rating: 4.9,
      onTime: '99%',
      status: 'Active'
    },
    {
      id: 'HHR-031',
      company: 'HandyHome Repairs',
      contact: 'Sofia Martin · HHR-031',
      initials: 'HH',
      bgColor: 'bg-violet-100 text-violet-700',
      category: 'Home repairs',
      jobs: 128,
      rating: 4.6,
      onTime: '95%',
      status: 'Active'
    }
  ]

  const filtered = providers.filter(p => 
    p.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Service providers</h1>
            <p className="text-sm text-slate-500 mt-1">
              Monitor the local partners delivering reliable services across your city.
            </p>
          </div>
          <button className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm self-start sm:self-auto">
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export directory</span>
          </button>
        </div>

        {/* Directory Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Card Top */}
          <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-slate-800">Provider directory</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                • 248 providers
              </span>
            </div>
            <div className="flex items-center gap-6 text-xs text-slate-500">
              <div>
                Citywide rating <span className="font-semibold text-slate-800">4.8 / 5</span>
              </div>
              <div className="w-px h-3 bg-slate-200"></div>
              <div>
                <span className="font-semibold text-emerald-600">97%</span> on-time completion
              </div>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="px-5 border-b border-slate-200/80 flex items-center gap-6 text-xs font-medium">
            <button 
              onClick={() => setActiveTab('all')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'all' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              All providers
            </button>
            <button 
              onClick={() => setActiveTab('home')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'home' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Home services
            </button>
            <button 
              onClick={() => setActiveTab('transportation')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'transportation' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Transportation
            </button>
            <button 
              onClick={() => setActiveTab('community')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'community' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Community services
            </button>
          </div>

          {/* Filter / Search Bar */}
          <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search company or contact..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>All categories</option>
                <option>Home & garden</option>
                <option>Transportation</option>
                <option>Electrical</option>
                <option>Plumbing</option>
              </select>
              <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>All performance</option>
                <option>95%+ On-time</option>
                <option>4.8+ Rating</option>
              </select>
              <button className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Providers Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                <tr>
                  <th className="py-3 px-5">Company</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">Jobs</th>
                  <th className="py-3 px-5">Rating</th>
                  <th className="py-3 px-5">On Time</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full font-bold flex items-center justify-center text-xs ${p.bgColor}`}>
                          {p.initials}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{p.company}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">{p.contact}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-medium">
                      {p.category}
                    </td>
                    <td className="py-3.5 px-5 text-slate-900 font-medium">
                      {p.jobs}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-1 font-semibold text-slate-800">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>{p.rating}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-emerald-600 font-semibold">
                      {p.onTime}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        to={`/providers/${p.id}`}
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
              Showing <span className="font-semibold text-slate-800">1–6</span> of <span className="font-semibold text-slate-800">248</span> providers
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

