import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  MessageSquare, 
  Edit3, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  CheckSquare 
} from 'lucide-react'

export default function EmployeeDetail() {
  const [tab, setTab] = useState('Overview')

  return (
    <ProviderLayout title="Daniel Brooks" breadcrumb="Employees">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Daniel Brooks</h1>
            <p className="text-xs text-slate-500 mt-1">
              Employee directory / EMP-012 · Bus driver
            </p>
          </div>
          <div className="flex items-center space-x-2.5">
            <Link
              to="/messages"
              className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-2xs"
            >
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              <span>Send message</span>
            </Link>
            <button className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-2xs">
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit employee</span>
            </button>
          </div>
        </div>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column (1 col) Profile */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-5">
              <div className="flex flex-col items-center text-center pb-4 border-b border-slate-100">
                <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xl mb-3 shadow-inner">
                  DB
                </div>
                <h3 className="text-base font-bold text-slate-900">Daniel Brooks</h3>
                <p className="text-xs text-slate-500 mt-0.5">Bus driver · Operations</p>
                <span className="mt-2 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-semibold rounded">
                  Active · On duty
                </span>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Email</span>
                  <p className="font-semibold text-slate-800 mt-0.5">daniel.brooks@harbortransit.co</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Phone</span>
                  <p className="font-semibold text-slate-800 mt-0.5">+1 415 555 0142</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Joined</span>
                  <p className="font-semibold text-slate-800 mt-0.5">14 March 2022</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Current assignment</span>
                  <p className="font-semibold text-slate-800 mt-0.5">R-12 · Harbor loop / BUS-104</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">License</span>
                  <p className="font-semibold text-slate-800 mt-0.5">Class B · Expires 14 Mar 2028</p>
                </div>
              </div>
            </div>

            {/* Performance snapshot */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-3 text-xs">
              <h4 className="font-bold text-slate-900">Performance snapshot</h4>
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Completion</span>
                  <div className="text-xl font-bold text-slate-900 mt-0.5">98.2%</div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Rating</span>
                  <div className="text-xl font-bold text-slate-900 mt-0.5">4.9 / 5</div>
                </div>
              </div>
              <p className="text-[11px] text-emerald-600 font-medium pt-1">
                Excellent standing · October 2026
              </p>
            </div>
          </div>

          {/* Right Column (2 cols) Tabs & Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs */}
            <div className="flex border-b border-slate-200 text-xs font-semibold space-x-6">
              {['Overview', 'Work history', 'Bonuses', 'Disciplinary records', 'Tasks'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`pb-3 relative transition-colors ${
                    tab === t ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t}
                  {tab === t && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
                </button>
              ))}
            </div>

            {/* Work history */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Work history</h3>
                <span className="text-xs text-blue-600 font-semibold hover:underline cursor-pointer">
                  Full history →
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold">
                      <th className="py-2.5 px-3 font-semibold">Period</th>
                      <th className="py-2.5 px-3 font-semibold">Role / assignment</th>
                      <th className="py-2.5 px-3 font-semibold">Completed trips</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">Nov 2026</td>
                      <td className="py-2.5 px-3">Driver · R-12 Harbor loop</td>
                      <td className="py-2.5 px-3">12</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 font-semibold rounded text-[10px]">
                          Active
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">Oct 2026</td>
                      <td className="py-2.5 px-3">Driver · R-12 Harbor loop</td>
                      <td className="py-2.5 px-3">164</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 font-semibold rounded text-[10px]">
                          Completed
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bonuses & Disciplinary records */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900">Bonuses</h4>
                  <span className="text-blue-600 font-semibold hover:underline cursor-pointer">View all</span>
                </div>
                <span className="inline-block px-2 py-0.5 bg-cyan-50 text-cyan-700 font-semibold rounded text-[10px]">
                  October recognition
                </span>
                <div className="text-2xl font-bold text-slate-900">$250.00</div>
                <p className="text-[11px] text-slate-500">On-time service award · Issued 1 Nov 2026</p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-3 text-xs">
                <h4 className="font-bold text-slate-900">Disciplinary records</h4>
                <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-700 font-semibold rounded text-[10px]">
                  No active records
                </span>
                <p className="text-[11px] text-slate-500">
                  No disciplinary actions recorded in the last 12 months.
                </p>
                <div className="pt-2 text-[11px] text-slate-400 hover:text-slate-600 cursor-pointer underline">
                  View archived records →
                </div>
              </div>
            </div>

            {/* Assigned tasks */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-900">Assigned tasks</h4>
                <span className="text-blue-600 font-semibold hover:underline cursor-pointer">Assign task +</span>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50/50">
                  <div className="flex items-center space-x-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <div>
                      <div className="font-semibold text-slate-900">Complete pre-trip safety checklist</div>
                      <div className="text-[11px] text-slate-400">Today · 06:00 AM · BUS-104</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 font-semibold rounded text-[10px]">
                    Completed
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50/50">
                  <div className="flex items-center space-x-3">
                    <Clock className="w-4 h-4 text-blue-500" />
                    <div>
                      <div className="font-semibold text-slate-900">Confirm accessible pickup for Maya Patel</div>
                      <div className="text-[11px] text-slate-400">Today · 10:15 AM · REQ-2048</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-600 font-semibold rounded text-[10px]">
                    In progress
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:bg-slate-50/50">
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="font-semibold text-slate-900">Submit end-of-shift vehicle report</div>
                      <div className="text-[11px] text-slate-400">Today · 6:00 PM · BUS-104</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-600 font-semibold rounded text-[10px]">
                    Pending
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

