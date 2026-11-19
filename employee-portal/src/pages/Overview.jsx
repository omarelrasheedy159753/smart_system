import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import EmployeeLayout from '../layouts/EmployeeLayout'
import { 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Sparkles, 
  ChevronRight,
  TrendingUp,
  Flame
} from 'lucide-react'

export default function Overview() {
  const navigate = useNavigate()

  const priorities = [
    {
      id: 'TSK-1042',
      title: 'Review onboarding flow',
      category: 'Design · TSK-1042',
      due: 'Today',
      priority: 'High',
      priorityColor: 'text-rose-600',
      status: 'In progress',
      statusBadge: 'bg-blue-50 text-blue-700'
    },
    {
      id: 'TSK-1043',
      title: 'Prepare sprint handoff',
      category: 'Delivery · TSK-1043',
      due: 'Today',
      priority: 'High',
      priorityColor: 'text-rose-600',
      status: 'Assigned',
      statusBadge: 'bg-amber-50 text-amber-800'
    },
    {
      id: 'TSK-1044',
      title: 'Update design system',
      category: 'Design · TSK-1044',
      due: 'Nov 13',
      priority: 'Medium',
      priorityColor: 'text-amber-600',
      status: 'In progress',
      statusBadge: 'bg-blue-50 text-blue-700'
    },
    {
      id: 'TSK-1045',
      title: 'Audit notification settings',
      category: 'Research · TSK-1045',
      due: 'Nov 16',
      priority: 'Medium',
      priorityColor: 'text-amber-600',
      status: 'Assigned',
      statusBadge: 'bg-amber-50 text-amber-800'
    }
  ]

  return (
    <EmployeeLayout breadcrumb="WORKSPACE / OVERVIEW">
      <div className="space-y-7">
        {/* Top Greeting Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Good morning, Jordan</h1>
            <p className="text-xs text-slate-500 mt-1">
              Here's where things stand. Let's make today count.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-500 font-medium">Thursday, November 12, 2026</span>
            <button
              onClick={() => navigate('/tasks')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
            >
              View my tasks
            </button>
          </div>
        </div>

        {/* 4 Stat KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Total assigned</span>
            <div className="text-3xl font-bold text-blue-600 mt-2">12</div>
            <div className="text-[11px] text-slate-400 mt-1">Your current workload</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Pending</span>
            <div className="text-3xl font-bold text-amber-600 mt-2">05</div>
            <div className="text-[11px] text-slate-400 mt-1">Ready to get started</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">In progress</span>
            <div className="text-3xl font-bold text-blue-600 mt-2">03</div>
            <div className="text-[11px] text-slate-400 mt-1">Moving things forward</div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500">Completed</span>
            <div className="text-3xl font-bold text-emerald-600 mt-2">04</div>
            <div className="text-[11px] text-slate-400 mt-1">Nice work this week</div>
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Your next priorities (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Your next priorities</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Focus on what needs your attention first.</p>
                </div>
                <Link to="/tasks" className="text-xs text-blue-600 hover:text-blue-700 font-semibold">
                  View all tasks
                </Link>
              </div>

              <div className="divide-y divide-slate-100 mt-2">
                {priorities.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => navigate(`/tasks/${item.id}`)}
                    className="py-3.5 flex items-center justify-between hover:bg-slate-50/80 px-2 rounded-lg transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-slate-900 text-xs hover:text-blue-600 transition-colors">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{item.category}</div>
                    </div>

                    <div className="flex items-center space-x-6 text-xs">
                      <span className="text-slate-500 font-medium text-[11px]">{item.due}</span>
                      <span className={`font-semibold text-[11px] w-14 ${item.priorityColor}`}>
                        {item.priority}
                      </span>
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-medium ${item.statusBadge}`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Workload Progress & Motivation (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Card 1: A productive week */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900">A productive week</h3>
              <p className="text-xs text-slate-500 mt-1">4 of 12 tasks completed</p>

              <div className="mt-4">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: '33%' }}></div>
                </div>
                <div className="text-xl font-bold text-blue-600 mt-3">33%</div>
                <div className="text-xs text-slate-400 mt-0.5">of your workload is done</div>
              </div>
            </div>

            {/* Card 2: One thing at a time */}
            <div className="bg-gradient-to-br from-blue-50/60 to-white rounded-xl border border-blue-100 p-6 shadow-sm space-y-2">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
                One thing at a time
              </span>
              <h3 className="text-base font-bold text-slate-900">You've got this.</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Start with your two tasks due today, then make room for what's next.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Sub-banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-2 border-t border-slate-200/70 text-xs">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
              This week
            </span>
            <span className="font-semibold text-slate-800">Steady progress is still progress.</span>
          </div>
          <div className="text-slate-500 mt-2 sm:mt-0">
            Your next deadline is today · Nov 12
          </div>
        </div>
      </div>
    </EmployeeLayout>
  )
}
