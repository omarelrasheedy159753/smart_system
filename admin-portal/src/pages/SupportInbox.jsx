import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  LifeBuoy, 
  Search, 
  Filter, 
  ArrowUpRight, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Mail,
  Download,
  Plus
} from 'lucide-react'

export default function SupportInbox() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const tickets = [
    {
      id: 'TKT-0841',
      citizen: 'Sarah Chen',
      email: 'sarah.chen@email.com',
      subject: 'Bus pass renewal verification issue',
      category: 'Transportation',
      priority: 'High',
      priorityBadge: 'bg-rose-50 text-rose-700 border-rose-200',
      time: '12 min ago',
      status: 'Open',
      statusBadge: 'bg-blue-50 text-blue-700',
      unread: true
    },
    {
      id: 'TKT-0840',
      citizen: 'James Wilson',
      email: 'j.wilson@email.com',
      subject: 'Question regarding bulk trash pickup schedule',
      category: 'Sanitation',
      priority: 'Medium',
      priorityBadge: 'bg-amber-50 text-amber-700 border-amber-200',
      time: '1 hour ago',
      status: 'In progress',
      statusBadge: 'bg-amber-50 text-amber-700',
      unread: false
    },
    {
      id: 'TKT-0839',
      citizen: 'Aisha Patel',
      email: 'aisha.p@email.com',
      subject: 'Permit request for neighborhood block party',
      category: 'Community',
      priority: 'Low',
      priorityBadge: 'bg-slate-100 text-slate-700 border-slate-200',
      time: '3 hours ago',
      status: 'In progress',
      statusBadge: 'bg-amber-50 text-amber-700',
      unread: false
    },
    {
      id: 'TKT-0838',
      citizen: 'Michael Brooks',
      email: 'm.brooks@email.com',
      subject: 'Incorrect booking status displayed on provider profile',
      category: 'Services',
      priority: 'High',
      priorityBadge: 'bg-rose-50 text-rose-700 border-rose-200',
      time: '5 hours ago',
      status: 'Open',
      statusBadge: 'bg-blue-50 text-blue-700',
      unread: true
    },
    {
      id: 'TKT-0837',
      citizen: 'Emma Davis',
      email: 'emma.d@email.com',
      subject: 'Street parking payment receipt copy request',
      category: 'Parking',
      priority: 'Low',
      priorityBadge: 'bg-slate-100 text-slate-700 border-slate-200',
      time: '1 day ago',
      status: 'Resolved',
      statusBadge: 'bg-emerald-50 text-emerald-700',
      unread: false
    },
    {
      id: 'TKT-0836',
      citizen: 'Daniel Kim',
      email: 'daniel.kim@email.com',
      subject: 'Complaint regarding missed morning bus on Route 08',
      category: 'Transit',
      priority: 'Medium',
      priorityBadge: 'bg-amber-50 text-amber-700 border-amber-200',
      time: '1 day ago',
      status: 'Resolved',
      statusBadge: 'bg-emerald-50 text-emerald-700',
      unread: false
    }
  ]

  const filtered = tickets.filter(t => 
    t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.citizen.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Support inbox</h1>
            <p className="text-sm text-slate-500 mt-1">
              Respond to citizen inquiries, account questions, and service escalation tickets.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm">
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export</span>
            </button>
            <button className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm">
              <Plus className="w-3.5 h-3.5" />
              <span>Create ticket</span>
            </button>
          </div>
        </div>

        {/* Tickets Box Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Top Info */}
          <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-slate-800">Support conversations</h2>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                128 tickets
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span>Avg first response: <strong className="text-slate-800">14 minutes</strong></span>
              <div className="w-px h-3 bg-slate-200"></div>
              <span>Resolution rate: <strong className="text-emerald-600">96.5%</strong></span>
            </div>
          </div>

          {/* Status Tabs */}
          <div className="px-5 border-b border-slate-200/80 flex items-center gap-6 text-xs font-medium">
            <button 
              onClick={() => setActiveTab('all')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'all' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              All tickets · 128
            </button>
            <button 
              onClick={() => setActiveTab('open')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'open' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Open · 14
            </button>
            <button 
              onClick={() => setActiveTab('in_progress')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'in_progress' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              In progress · 26
            </button>
            <button 
              onClick={() => setActiveTab('resolved')}
              className={`py-3 border-b-2 transition-colors ${activeTab === 'resolved' ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              Resolved · 88
            </button>
          </div>

          {/* Search & Filters */}
          <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search ticket by citizen, ID or subject..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>All categories</option>
                <option>Transportation</option>
                <option>Sanitation</option>
                <option>Community</option>
                <option>Services</option>
              </select>
              <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>All priorities</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>

          {/* Tickets Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                <tr>
                  <th className="py-3 px-5">Ticket & Subject</th>
                  <th className="py-3 px-5">Citizen</th>
                  <th className="py-3 px-5">Category</th>
                  <th className="py-3 px-5">Priority</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Last Activity</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        {t.unread && (
                          <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" title="Unread"></span>
                        )}
                        <div>
                          <Link 
                            to={`/support/${t.id}`}
                            className="font-bold text-slate-900 hover:text-blue-600 transition-colors"
                          >
                            {t.subject}
                          </Link>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">#{t.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-slate-800">{t.citizen}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{t.email}</div>
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-medium">
                      {t.category}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold border ${t.priorityBadge}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${t.statusBadge}`}>
                        • {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-slate-500 font-medium">
                      {t.time}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <Link
                        to={`/support/${t.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        <span>Open Thread</span>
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
              Showing <span className="font-semibold text-slate-800">1–6</span> of <span className="font-semibold text-slate-800">128</span> tickets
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

