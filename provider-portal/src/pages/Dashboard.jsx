import React from 'react'
import { Link } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Calendar as CalendarIcon, 
  Mail, 
  Bus, 
  TrendingUp, 
  ArrowUpRight, 
  AlertCircle, 
  CheckCircle2, 
  FileText, 
  Wrench, 
  Clock 
} from 'lucide-react'

export default function Dashboard() {
  return (
    <ProviderLayout title="Dashboard" breadcrumb="Dashboard">
      <div className="space-y-6 max-w-7xl">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Good morning, Alex</h1>
            <p className="text-xs text-slate-500 mt-1">
              Monday, 2 November 2026 · Here's what's happening at Harbor Transit.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-600 font-medium shadow-2xs">
              <CalendarIcon className="w-4 h-4 text-slate-400" />
              <span>02 Nov 2026</span>
            </div>
            <Link
              to="/services/calendar"
              className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition-colors shadow-2xs"
            >
              <span>View calendar</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Open requests</span>
              <Mail className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">24</div>
            <div className="text-[11px] text-blue-600 mt-1.5 font-medium">
              12 new · 4 need a response
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Appointments today</span>
              <CalendarIcon className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">18</div>
            <div className="text-[11px] text-slate-500 mt-1.5">
              Next pickup at 10:30 AM
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Buses on route</span>
              <Bus className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">21 / 24</div>
            <div className="text-[11px] text-slate-500 mt-1.5">
              3 vehicles at Harbor depot
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">On-time performance</span>
              <TrendingUp className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">96.4%</div>
            <div className="text-[11px] text-emerald-600 mt-1.5 font-medium flex items-center space-x-1">
              <span>↑ 2.1% from last month</span>
            </div>
          </div>
        </div>

        {/* Two Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Requests needing attention */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">Requests needing attention</h2>
                <Link to="/services/requests" className="text-xs text-blue-600 font-semibold hover:underline flex items-center space-x-1">
                  <span>View all requests</span>
                  <span>→</span>
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-medium">
                      <th className="pb-3 font-medium">Request / citizen</th>
                      <th className="pb-3 font-medium">Service</th>
                      <th className="pb-3 font-medium">Received</th>
                      <th className="pb-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-slate-700">
                    <tr className="hover:bg-slate-50/60 transition-colors cursor-pointer">
                      <td className="py-3 font-semibold text-slate-900">
                        <Link to="/services/requests/REQ-2048" className="hover:text-blue-600">
                          REQ-2048 · Maya Patel
                        </Link>
                      </td>
                      <td className="py-3 text-slate-600">Accessible shuttle</td>
                      <td className="py-3 text-slate-500">02 Nov</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-50 text-blue-600 rounded">
                          New
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 font-semibold text-slate-900">REQ-2047 · James Wilson</td>
                      <td className="py-3 text-slate-600">Group transfer</td>
                      <td className="py-3 text-slate-500">02 Nov</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-amber-50 text-amber-600 rounded">
                          Pending
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 font-semibold text-slate-900">REQ-2046 · Elena García</td>
                      <td className="py-3 text-slate-600">Airport connection</td>
                      <td className="py-3 text-slate-500">02 Nov</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-sky-50 text-sky-600 rounded">
                          Scheduled
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center space-x-2 text-[11px]">
                <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 font-semibold rounded text-[10px]">
                  SLA healthy
                </span>
                <span className="text-slate-500">Average first response: 18 minutes</span>
              </div>
            </div>

            {/* My tasks */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">My tasks</h2>
                <Link to="/employees/tasks" className="text-xs text-blue-600 font-semibold hover:underline flex items-center space-x-1">
                  <span>Task board</span>
                  <span>→</span>
                </Link>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900">Assign driver for REQ-2048</h4>
                      <p className="text-[11px] text-slate-500">Due today, 10:00 AM · Emma Wilson</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-600">
                    High
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                      <Wrench className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900">Review weekly vehicle inspections</h4>
                      <p className="text-[11px] text-slate-500">Due today, 3:00 PM · Sophie Turner</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-600">
                    Medium
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900">Publish November route timetable</h4>
                      <p className="text-[11px] text-slate-500">Due tomorrow · Priya Shah</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    Low
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (1/3) */}
          <div className="space-y-6">
            {/* Today's appointments */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">Today's appointments</h2>
                <Link to="/services/calendar" className="text-xs text-blue-600 font-semibold hover:underline flex items-center space-x-1">
                  <span>Calendar</span>
                  <span>→</span>
                </Link>
              </div>

              <div className="space-y-3.5">
                <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                  <div className="flex space-x-2.5">
                    <CalendarIcon className="w-4 h-4 text-blue-500 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900">10:30 · Maya Patel</h4>
                      <p className="text-[11px] text-slate-500">Accessible shuttle · 18 Willow St</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-50 text-blue-600 rounded">
                    Next
                  </span>
                </div>

                <div className="flex items-start space-x-2.5 pb-3 border-b border-slate-100">
                  <CalendarIcon className="w-4 h-4 text-slate-400 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">11:15 · Elena García</h4>
                    <p className="text-[11px] text-slate-500">Airport connection · 42 Market St</p>
                  </div>
                </div>

                <div className="flex items-start space-x-2.5">
                  <CalendarIcon className="w-4 h-4 text-slate-400 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">14:00 · James Wilson</h4>
                    <p className="text-[11px] text-slate-500">Group transfer · Central Library</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Operations alerts */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900">Operations alerts</h2>
                <span className="text-xs text-blue-600 font-semibold hover:underline cursor-pointer">
                  View all →
                </span>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-amber-50/70 border border-amber-200/70 rounded-xl text-xs">
                  <div className="font-semibold text-amber-900">R-08 running 12 minutes late</div>
                  <p className="text-[11px] text-amber-800 mt-1 leading-relaxed">
                    Roadworks on Market Street. Marcus Reed has been notified.
                  </p>
                  <div className="mt-2 text-[10px] text-amber-700/80 font-medium">
                    Reported at 09:32 · <span className="underline cursor-pointer">Monitor disruption →</span>
                  </div>
                </div>

                <div className="flex items-start space-x-2.5 p-3 rounded-lg border border-slate-100 text-xs">
                  <FileText className="w-4 h-4 text-slate-400 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-900">3 inspection reports due</div>
                    <div className="text-[11px] text-slate-500">Fleet compliance · Today</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

