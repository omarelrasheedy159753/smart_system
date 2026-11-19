import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import EmployeeLayout from '../layouts/EmployeeLayout'
import { 
  Search, 
  Filter, 
  ChevronDown, 
  ArrowUpRight 
} from 'lucide-react'

export default function MyTasks() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const tasks = [
    {
      id: 'TSK-1042',
      title: 'Review onboarding flow',
      description: 'Review the first-time user journey and share feedback.',
      priority: 'High',
      priorityColor: 'text-rose-600',
      deadline: 'Nov 12, 2026',
      status: 'In progress',
      statusClass: 'bg-blue-50 text-blue-700'
    },
    {
      id: 'TSK-1043',
      title: 'Prepare sprint handoff',
      description: 'Organize final designs and handoff notes for engineering.',
      priority: 'High',
      priorityColor: 'text-rose-600',
      deadline: 'Nov 12, 2026',
      status: 'Assigned',
      statusClass: 'bg-amber-50 text-amber-800'
    },
    {
      id: 'TSK-1044',
      title: 'Update design system',
      description: 'Document the latest button and form field patterns.',
      priority: 'Medium',
      priorityColor: 'text-amber-600',
      deadline: 'Nov 13, 2026',
      status: 'In progress',
      statusClass: 'bg-blue-50 text-blue-700'
    },
    {
      id: 'TSK-1045',
      title: 'Audit notification settings',
      description: 'Review existing notification preferences and gaps.',
      priority: 'Medium',
      priorityColor: 'text-amber-600',
      deadline: 'Nov 16, 2026',
      status: 'Assigned',
      statusClass: 'bg-amber-50 text-amber-800'
    },
    {
      id: 'TSK-1046',
      title: 'Create empty states',
      description: 'Design helpful empty states for the employee portal.',
      priority: 'Medium',
      priorityColor: 'text-amber-600',
      deadline: 'Nov 17, 2026',
      status: 'Assigned',
      statusClass: 'bg-amber-50 text-amber-800'
    },
    {
      id: 'TSK-1047',
      title: 'Review usability findings',
      description: 'Summarize insights from the latest research sessions.',
      priority: 'High',
      priorityColor: 'text-rose-600',
      deadline: 'Nov 18, 2026',
      status: 'In progress',
      statusClass: 'bg-blue-50 text-blue-700'
    },
    {
      id: 'TSK-1048',
      title: 'Refresh help center links',
      description: 'Check and update support links across the workspace.',
      priority: 'Low',
      priorityColor: 'text-slate-500',
      deadline: 'Nov 19, 2026',
      status: 'Assigned',
      statusClass: 'bg-amber-50 text-amber-800'
    },
    {
      id: 'TSK-1049',
      title: 'Share weekly progress',
      description: 'Prepare a concise team update for the weekly review.',
      priority: 'Low',
      priorityColor: 'text-slate-500',
      deadline: 'Nov 20, 2026',
      status: 'Assigned',
      statusClass: 'bg-amber-50 text-amber-800'
    }
  ]

  const filtered = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.description.toLowerCase().includes(searchTerm.toLowerCase())
    if (activeTab === 'assigned') return matchesSearch && t.status === 'Assigned'
    if (activeTab === 'in_progress') return matchesSearch && t.status === 'In progress'
    return matchesSearch
  })

  return (
    <EmployeeLayout breadcrumb="WORKSPACE / MY TASKS">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My tasks</h1>
            <p className="text-xs text-slate-500 mt-1">
              Your work, all in one place. Pick a task to see the details.
            </p>
          </div>

          <div className="flex items-center">
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              8 active tasks
            </span>
          </div>
        </div>

        {/* Tasks Container Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          {/* Status Filter Tabs */}
          <div className="px-6 border-b border-slate-100 flex items-center space-x-6 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('all')}
              className={`py-3.5 border-b-2 transition-colors ${
                activeTab === 'all'
                  ? 'border-blue-600 text-blue-600 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              All active · 8
            </button>
            <button
              onClick={() => setActiveTab('assigned')}
              className={`py-3.5 border-b-2 transition-colors ${
                activeTab === 'assigned'
                  ? 'border-blue-600 text-blue-600 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Assigned · 5
            </button>
            <button
              onClick={() => setActiveTab('in_progress')}
              className={`py-3.5 border-b-2 transition-colors ${
                activeTab === 'in_progress'
                  ? 'border-blue-600 text-blue-600 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              In progress · 3
            </button>
          </div>

          {/* Search & Sort Bar */}
          <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by task name or ID"
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>All priorities</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>

              <select className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none">
                <option>Due date ↓</option>
                <option>Due date ↑</option>
                <option>Recently assigned</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-400 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-100">
                <tr>
                  <th className="py-3 px-6">Task & description</th>
                  <th className="py-3 px-6">Priority</th>
                  <th className="py-3 px-6">Deadline</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-6">
                      <Link 
                        to={`/tasks/${t.id}`}
                        className="font-bold text-slate-900 hover:text-blue-600 transition-colors block text-xs"
                      >
                        {t.title}
                      </Link>
                      <div className="text-[11px] text-slate-400 mt-0.5">{t.description}</div>
                    </td>
                    <td className="py-3.5 px-6 font-semibold">
                      <span className={t.priorityColor}>{t.priority}</span>
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 font-medium">
                      {t.deadline}
                    </td>
                    <td className="py-3.5 px-6">
                      <span className={`inline-flex px-2.5 py-1 rounded-md text-[11px] font-medium ${t.statusClass}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <Link
                        to={`/tasks/${t.id}`}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer of Table */}
          <div className="p-4 border-t border-slate-100 text-xs text-slate-400">
            Showing all {filtered.length} active tasks
          </div>
        </div>

        {/* Footer Link */}
        <div className="pt-2 text-xs text-slate-500">
          Looking for completed work?{' '}
          <Link to="/history" className="text-blue-600 font-semibold hover:underline">
            View task history
          </Link>
        </div>
      </div>
    </EmployeeLayout>
  )
}
