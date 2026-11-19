import React from 'react'
import ProviderLayout from '../layouts/ProviderLayout'
import { Plus, Search, Calendar, LayoutGrid, List } from 'lucide-react'

export default function TaskBoard() {
  const columns = [
    {
      title: 'To do',
      count: 5,
      tasks: [
        {
          priority: 'High',
          priorityColor: 'bg-rose-50 text-rose-600',
          title: 'Assign driver for REQ-2048',
          desc: 'Confirm coverage for accessible pickup.',
          due: 'Today · 10:00',
          assignee: 'EW',
        },
        {
          priority: 'Medium',
          priorityColor: 'bg-amber-50 text-amber-600',
          title: 'Publish November timetable',
          desc: 'Review R-12 weekday departures.',
          due: '3 Nov · 09:00',
          assignee: 'PS',
        },
        {
          priority: 'Low',
          priorityColor: 'bg-slate-100 text-slate-600',
          title: 'Check spare vehicle readiness',
          desc: 'BUS-105 and BUS-110 at depot.',
          due: '3 Nov · 12:00',
          assignee: 'ST',
        },
      ],
    },
    {
      title: 'In progress',
      count: 7,
      tasks: [
        {
          priority: 'High',
          priorityColor: 'bg-rose-50 text-rose-600',
          title: 'Review weekly inspections',
          desc: 'Complete safety review for 6 buses.',
          due: 'Today · 15:00',
          assignee: 'ST',
          progress: 65,
        },
        {
          priority: 'High',
          priorityColor: 'bg-rose-50 text-rose-600',
          title: 'Confirm Maya Patel pickup',
          desc: 'REQ-2048 · Willow Street ramp.',
          due: 'Today · 10:15',
          assignee: 'DB',
          progress: 40,
        },
        {
          priority: 'Medium',
          priorityColor: 'bg-amber-50 text-amber-600',
          title: 'Monitor R-08 service delay',
          desc: 'DSP-031 · Market Street roadworks.',
          due: 'Today · 11:00',
          assignee: 'PS',
          progress: 25,
        },
      ],
    },
    {
      title: 'In review',
      count: 3,
      tasks: [
        {
          priority: 'Medium',
          priorityColor: 'bg-amber-50 text-amber-600',
          title: 'October driver performance',
          desc: 'Waiting for operations approval.',
          due: 'Today · 17:00',
          assignee: 'AM',
        },
        {
          priority: 'Low',
          priorityColor: 'bg-slate-100 text-slate-600',
          title: 'Update accessibility guide',
          desc: 'Pickup notes for community clinics.',
          due: '4 Nov · 12:00',
          assignee: 'EW',
        },
      ],
    },
    {
      title: 'Completed',
      count: 12,
      tasks: [
        {
          priority: 'Low',
          priorityColor: 'bg-slate-100 text-slate-600',
          title: 'Pre-trip safety checklist',
          desc: 'BUS-104 ready for morning service.',
          due: 'Today · 05:55',
          assignee: 'DB',
        },
        {
          priority: 'Medium',
          priorityColor: 'bg-amber-50 text-amber-600',
          title: 'Close Harbor Square incident',
          desc: 'DSP-029 · Normal service restored.',
          due: '1 Nov · 17:00',
          assignee: 'PS',
        },
      ],
    },
  ]

  return (
    <ProviderLayout title="Task board" breadcrumb="Employees">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Team task board</h1>
            <p className="text-xs text-slate-500 mt-1">Coordinate daily work, track priorities and keep your team moving.</p>
          </div>
          <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
            <Plus className="w-3.5 h-3.5" />
            <span>Create task</span>
          </button>
        </div>

        {/* Toolbar & Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search tasks"
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <select className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>All assignees</option>
              <option>Daniel Brooks</option>
              <option>Priya Shah</option>
            </select>

            <select className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>All priorities</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>

            <select className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>Due date</option>
              <option>Today</option>
              <option>This week</option>
            </select>
          </div>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600">
            <button className="flex items-center space-x-1 px-3 py-1 rounded-md bg-blue-600 text-white font-semibold">
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button className="flex items-center space-x-1 px-3 py-1 rounded-md hover:text-slate-900">
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* 4 Kanban Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {columns.map((col, idx) => (
            <div key={idx} className="bg-slate-100/70 rounded-xl p-3 space-y-3">
              <div className="flex items-center justify-between text-xs px-1">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-800">{col.title}</span>
                  <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                    {col.count}
                  </span>
                </div>
                <button className="text-slate-400 hover:text-slate-600 p-0.5">
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                {col.tasks.map((task, tIdx) => (
                  <div
                    key={tIdx}
                    className="bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2.5 hover:border-slate-300 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${task.priorityColor}`}>
                        {task.priority}
                      </span>
                      <button className="text-slate-300 hover:text-slate-500 font-bold tracking-widest text-xs">
                        ···
                      </button>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-snug">{task.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-1 leading-normal">{task.desc}</p>
                    </div>

                    {task.progress && (
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${task.progress}%` }}
                        ></div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{task.due}</span>
                      </div>
                      <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[9px]">
                        {task.assignee}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button className="w-full py-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium text-left px-1 flex items-center space-x-1">
                <span>+ Add task</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </ProviderLayout>
  )
}

