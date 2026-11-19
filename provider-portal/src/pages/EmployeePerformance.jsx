import React from 'react'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  FileText, 
  Clock, 
  Star, 
  Users, 
  ChevronDown, 
  TrendingUp, 
  CheckSquare, 
  ArrowUpRight 
} from 'lucide-react'

export default function EmployeePerformance() {
  const scorecard = [
    { name: 'Daniel Brooks', role: 'Bus driver', tasks: '54 / 55', completion: '98.2%', onTime: '98.6%', rating: '4.9 / 5' },
    { name: 'Priya Shah', role: 'Dispatcher', tasks: '61 / 64', completion: '95.3%', onTime: '97.1%', rating: '4.8 / 5' },
    { name: 'Marcus Reed', role: 'Bus driver', tasks: '49 / 53', completion: '92.5%', onTime: '94.2%', rating: '4.7 / 5' },
    { name: 'Sophie Turner', role: 'Fleet technician', tasks: '38 / 40', completion: '95.0%', onTime: '96.8%', rating: '4.8 / 5' },
  ]

  const barData = [
    { month: 'May', val: 82, pct: '82%' },
    { month: 'Jun', val: 86, pct: '86%' },
    { month: 'Jul', val: 88, pct: '88%' },
    { month: 'Aug', val: 90, pct: '90%' },
    { month: 'Sep', val: 90, pct: '90%' },
    { month: 'Oct', val: 94.2, pct: '94.2%', active: true },
  ]

  return (
    <ProviderLayout title="Performance" breadcrumb="Employees">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Employee performance</h1>
            <p className="text-xs text-slate-500 mt-1">
              Understand team productivity, service quality and individual contribution.
            </p>
          </div>
          <div className="flex items-center space-x-2.5">
            <div className="flex items-center space-x-2 bg-white border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 shadow-2xs">
              <span>October 2026</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
              <FileText className="w-3.5 h-3.5" />
              <span>Generate report</span>
            </button>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Task completion</span>
              <CheckSquare className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">94.2%</div>
            <div className="text-[11px] text-emerald-600 mt-1 font-medium">↑ 4.6% vs September</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">On-time arrivals</span>
              <Clock className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">96.4%</div>
            <div className="text-[11px] text-emerald-600 mt-1 font-medium">↑ 2.1% vs September</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Avg. citizen rating</span>
              <Star className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">4.8 / 5</div>
            <div className="text-[11px] text-slate-400 mt-1">316 citizen reviews</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Team utilization</span>
              <Users className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">87%</div>
            <div className="text-[11px] text-slate-400 mt-1">Within target range: 80–90%</div>
          </div>
        </div>

        {/* Middle Two Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Trend Bar Chart (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Completion rate trend (%)</h3>
              <span className="text-xs text-blue-600 font-semibold cursor-pointer">Last 6 months</span>
            </div>

            {/* Custom Bar Chart Visual */}
            <div className="h-44 pt-6 flex items-end justify-between gap-3 px-4 border-b border-slate-100">
              {barData.map((item, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <span className="text-[10px] font-bold text-slate-500 mb-1 opacity-90">{item.val}</span>
                  <div
                    className={`w-full max-w-[54px] rounded-t-md transition-all ${
                      item.active ? 'bg-blue-600 shadow-sm' : 'bg-blue-200 hover:bg-blue-300'
                    }`}
                    style={{ height: `${(item.val / 100) * 120}px` }}
                  ></div>
                  <span className="text-[11px] font-semibold text-slate-500 mt-2">{item.month}</span>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-slate-400 pt-1">
              Target: 90% · Team exceeded target for the third consecutive month.
            </p>
          </div>

          {/* Team Goals (1 col) */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-5">
            <h3 className="text-sm font-bold text-slate-900">Team goals</h3>

            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between font-semibold text-slate-800 mb-1.5">
                  <span>On-time service</span>
                  <span className="text-emerald-600 font-bold">96.4% / 95%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: '96.4%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between font-semibold text-slate-800 mb-1.5">
                  <span>Safety training completion</span>
                  <span className="text-emerald-600 font-bold">30 / 32 staff</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-full rounded-full" style={{ width: '93.7%' }}></div>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-blue-50/50 border border-blue-100 rounded-xl space-y-1">
              <div className="text-xs font-bold text-slate-900">October performance report</div>
              <div className="text-[11px] text-blue-600 font-semibold hover:underline cursor-pointer flex items-center space-x-1">
                <span>Ready to download · PDF, 1.2 MB</span>
                <span>→</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Scorecard Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Employee scorecard</h2>
            <span className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">
              View all 32 employees →
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="py-3 px-4 font-semibold">Employee</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Tasks completed</th>
                  <th className="py-3 px-4 font-semibold">Completion</th>
                  <th className="py-3 px-4 font-semibold">On-time rate</th>
                  <th className="py-3 px-4 font-semibold">Rating</th>
                  <th className="py-3 px-4 font-semibold text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {scorecard.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 font-bold text-slate-900">{item.name}</td>
                    <td className="py-3 px-4 text-slate-600">{item.role}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{item.tasks}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{item.completion}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{item.onTime}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{item.rating}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-blue-600 hover:underline font-semibold cursor-pointer">
                        View →
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 border-t border-slate-100 text-[11px] text-slate-400">
            Updated 2 Nov 2026 at 08:00 · Performance based on completed work and verified feedback.
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

