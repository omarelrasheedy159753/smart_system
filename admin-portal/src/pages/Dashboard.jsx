import React from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import {
  Users,
  Briefcase,
  Calendar,
  MapPin,
  Bus,
  Calendar as CalendarIcon,
  ArrowUpRight,
  AlertCircle
} from 'lucide-react'

export default function Dashboard() {
  const serviceChart = [
    { month: 'May', req: 50, comp: 40 },
    { month: 'Jun', req: 70, comp: 60 },
    { month: 'Jul', req: 65, comp: 55 },
    { month: 'Aug', req: 85, comp: 75 },
    { month: 'Sep', req: 90, comp: 80 },
    { month: 'Oct', req: 100, comp: 90 },
  ]

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">City at a glance</h1>
            <p className="text-xs text-slate-500 mt-1">
              Good morning, Alex. Here's what's happening across Brookfield today.
            </p>
          </div>
          <div className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-600 font-medium shadow-2xs">
            <CalendarIcon className="w-4 h-4 text-slate-400" />
            <span>02 Nov 2026</span>
          </div>
        </div>

        {/* 5 Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-1.5">
              <span className="font-medium">Citizens</span>
              <Users className="w-4 h-4 text-b1lue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">12,486</div>
            <div className="text-[11px] text-emerald-600 mt-1 font-medium">↑ 8.2% this month</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-1.5">
              <span className="font-medium">Providers</span>
              <Briefcase className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">248</div>
            <div className="text-[11px] text-emerald-600 mt-1 font-medium">↑ 12 new this month</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-1.5">
              <span className="font-medium">Active requests</span>
              <Calendar className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">326</div>
            <div className="text-[11px] text-blue-600 mt-1 font-medium">84 scheduled for today</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-1.5">
              <span className="font-medium">Unresolved issues</span>
              <MapPin className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">47</div>
            <div className="text-[11px] text-amber-600 mt-1 font-medium">12 need attention</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-1.5">
              <span className="font-medium">Transport alerts</span>
              <Bus className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">3</div>
            <div className="text-[11px] text-rose-500 mt-1 font-medium">2 delays · 1 disruption</div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Double Bar Chart (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Service requests</h3>
                <p className="text-[11px] text-slate-400">Bookings and completed services over time.</p>
              </div>
              <span className="text-xs text-slate-400">Last 6 months</span>
            </div>

            <div className="flex items-center space-x-4 text-xs font-medium">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 bg-blue-600 rounded-sm"></span>
                <span className="text-slate-600">Requests</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm"></span>
                <span className="text-slate-600">Completed</span>
              </div>
            </div>

            {/* Custom Double Bar Chart */}
            <div className="h-44 pt-4 flex items-end justify-between gap-4 border-b border-slate-100 px-2">
              {serviceChart.map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end">
                  <div className="flex items-end space-x-1 w-full justify-center">
                    <div
                      className="w-4 bg-blue-600 rounded-t-sm"
                      style={{ height: `${item.req * 1.3}px` }}
                    ></div>
                    <div
                      className="w-4 bg-emerald-500 rounded-t-sm"
                      style={{ height: `${item.comp * 1.3}px` }}
                    ></div>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 mt-2">{item.month}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Donut Chart: City issues by status (1 col) */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">City issues by status</h3>
              <p className="text-[11px] text-slate-400">68 reports received this month</p>
            </div>

            {/* Simulated Donut Chart */}
            <div className="flex items-center justify-center py-2 relative">
              <div className="w-36 h-36 rounded-full border-8 border-emerald-500 border-t-amber-400 border-r-blue-600 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-900">68</span>
                <span className="text-[10px] text-slate-400 font-medium">total reports</span>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-2 pt-1 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  <span className="text-slate-600 font-medium">Resolved</span>
                </div>
                <span className="font-bold text-slate-800">21</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
                  <span className="text-slate-600 font-medium">In progress</span>
                </div>
                <span className="font-bold text-slate-800">30</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                  <span className="text-slate-600 font-medium">Open</span>
                </div>
                <span className="font-bold text-slate-800">17</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent activity (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Recent activity</h3>
              <span className="text-xs text-blue-600 font-semibold hover:underline cursor-pointer flex items-center space-x-1">
                <span>View all activity</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-medium">
                    <th className="pb-3 font-semibold">Activity</th>
                    <th className="pb-3 font-semibold">Reference</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 font-medium text-slate-900">Sarah Chen reported a road issue</td>
                    <td className="py-3 text-blue-600 font-semibold">#ISS-1042</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[10px] font-semibold">
                        In progress
                      </span>
                    </td>
                    <td className="py-3 text-right text-slate-400 font-medium">09:32</td>
                  </tr>
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 font-medium text-slate-900">GreenWorks completed a booking</td>
                    <td className="py-3 text-blue-600 font-semibold">#BK-2083</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[10px] font-semibold">
                        Completed
                      </span>
                    </td>
                    <td className="py-3 text-right text-slate-400 font-medium">09:15</td>
                  </tr>
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 font-medium text-slate-900">Sarah Chen opened a support ticket</td>
                    <td className="py-3 text-blue-600 font-semibold">#TKT-0841</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-600 rounded text-[10px] font-semibold">
                        Open
                      </span>
                    </td>
                    <td className="py-3 text-right text-slate-400 font-medium">08:45</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Needs your attention (1 col) */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Needs your attention</h3>
              <AlertCircle className="w-4 h-4 text-amber-500" />
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-start space-x-2.5 pb-3 border-b border-slate-100">
                <span className="w-2 h-2 rounded-full bg-blue-600 mt-1 shrink-0"></span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900">Route 24 running 12 minutes late</h4>
                    <span className="text-[10px] text-slate-400">10 min ago</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Brookfield Transit · Roadworks on Maple Ave</p>
                </div>
              </div>

              <div className="flex items-start space-x-2.5 pb-3 border-b border-slate-100">
                <span className="w-2 h-2 rounded-full bg-slate-300 mt-1 shrink-0"></span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900">12 city issues awaiting a response</h4>
                    <span className="text-[10px] text-slate-400">Today</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">3 high-priority reports in Downtown</p>
                </div>
              </div>

              <div className="flex items-start space-x-2.5">
                <span className="w-2 h-2 rounded-full bg-slate-300 mt-1 shrink-0"></span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900">8 unread support messages</h4>
                    <span className="text-[10px] text-slate-400">Today</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">5 citizens · 3 service providers</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

