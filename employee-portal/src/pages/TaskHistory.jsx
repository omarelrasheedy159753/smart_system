import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import EmployeeLayout from '../layouts/EmployeeLayout'
import { Search, ChevronDown, CheckCircle2 } from 'lucide-react'

export default function TaskHistory() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('recent')

  const records = [
    {
      id: 'TSK-1043',
      title: 'Prepare sprint handoff',
      category: 'TSK-1043 · Delivery',
      assigned: 'Nov 12, 2026',
      status: 'Assigned',
      statusClass: 'bg-amber-50 text-amber-800',
      updated: 'Nov 12 · 9:15 AM'
    },
    {
      id: 'TSK-1042',
      title: 'Review onboarding flow',
      category: 'TSK-1042 · Product design',
      assigned: 'Nov 10, 2026',
      status: 'In progress',
      statusClass: 'bg-blue-50 text-blue-700',
      updated: 'Nov 11 · 10:30 AM'
    },
    {
      id: 'TSK-1038',
      title: 'Finalize dashboard wireframes',
      category: 'TSK-1038 · Product design',
      assigned: 'Nov 9, 2026',
      status: 'Done',
      statusClass: 'bg-emerald-50 text-emerald-700',
      updated: 'Nov 11 · 9:00 AM'
    },
    {
      id: 'TSK-1037',
      title: 'QA employee profile screens',
      category: 'TSK-1037 · Quality review',
      assigned: 'Nov 9, 2026',
      status: 'Done',
      statusClass: 'bg-emerald-50 text-emerald-700',
      updated: 'Nov 10 · 4:45 PM'
    },
    {
      id: 'TSK-1036',
      title: 'Document navigation patterns',
      category: 'TSK-1036 · Design system',
      assigned: 'Nov 9, 2026',
      status: 'Done',
      statusClass: 'bg-emerald-50 text-emerald-700',
      updated: 'Nov 10 · 2:20 PM'
    },
    {
      id: 'TSK-1035',
      title: 'Review task card layouts',
      category: 'TSK-1035 · Product design',
      assigned: 'Nov 9, 2026',
      status: 'Done',
      statusClass: 'bg-emerald-50 text-emerald-700',
      updated: 'Nov 9 · 5:10 PM'
    }
  ]

  const filtered = records.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          r.category.toLowerCase().includes(searchTerm.toLowerCase())
    if (activeTab === 'completed') return matchesSearch && r.status === 'Done'
    return matchesSearch
  })

  return (
    <EmployeeLayout breadcrumb="WORKSPACE / TASK HISTORY">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Task history</h1>
          <p className="text-xs text-slate-500 mt-1">
            A clear record of your assignments, status updates, and completed work.
          </p>
        </div>

        {/* Top Summary Banner */}
        <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-white rounded-xl border border-blue-100 p-6 flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-6">
            <div className="text-4xl font-extrabold text-blue-600">04</div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Tasks completed this week</h2>
              <p className="text-xs text-slate-500 mt-0.5">Every finished task is a step forward.</p>
            </div>
          </div>

          <div className="text-xs font-bold text-slate-400 tracking-wider uppercase">
            Nov 9 – Nov 15, 2026
          </div>
        </div>

        {/* Records Container Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Tabs & Search */}
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveTab('recent')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'recent'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                Recent records
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'completed'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                Completed · 4
              </button>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search task history"
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <select className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>This week</option>
                <option>Last week</option>
                <option>This month</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-100">
                <tr>
                  <th className="py-3 px-6">Task</th>
                  <th className="py-3 px-6">Assigned</th>
                  <th className="py-3 px-6">Recorded status</th>
                  <th className="py-3 px-6 text-right">Last updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-6">
                      <Link 
                        to={`/tasks/${r.id}`}
                        className="font-bold text-slate-900 hover:text-blue-600 transition-colors block text-xs"
                      >
                        {r.title}
                      </Link>
                      <div className="text-[11px] text-slate-400 mt-0.5">{r.category}</div>
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 font-medium">
                      {r.assigned}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-md text-[11px] font-medium ${r.statusClass}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right text-slate-500 font-medium">
                      {r.updated}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="p-4 border-t border-slate-100 text-xs text-slate-400">
            {filtered.length} recent records
          </div>
        </div>

        {/* Sub-caption */}
        <div className="text-xs text-slate-400">
          Status changes are timestamped so you can always look back.
        </div>
      </div>
    </EmployeeLayout>
  )
}
