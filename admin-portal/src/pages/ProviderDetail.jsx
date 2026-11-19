import React from 'react'
import { useParams, Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Star, 
  CheckCircle2, 
  Clock, 
  Briefcase, 
  Calendar, 
  ArrowUpRight, 
  ShieldCheck,
  Check
} from 'lucide-react'

export default function ProviderDetail() {
  const { id } = useParams()

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">GreenWorks Services</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Providers / Company profile · {id || 'GWS-024'}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              to="/providers"
              className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to providers</span>
            </Link>
            <button className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs">
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Provider</span>
            </button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Provider Card & Offered Services */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 text-emerald-700 font-bold text-2xl flex items-center justify-center border-4 border-emerald-50">
                GW
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-3.5">GreenWorks Services</h2>
              <div className="mt-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Active provider
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-2">Home & garden · Since Feb 2025</p>

              <div className="border-t border-slate-100 mt-5 pt-5 text-left space-y-3.5 text-xs">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Primary contact
                  </span>
                  <div className="text-slate-800 font-medium">Maya Torres · Operations Manager</div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Email address
                  </span>
                  <div className="text-slate-700 font-medium">maya@greenworks.co</div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Phone number
                  </span>
                  <div className="text-slate-700 font-medium">+1 (555) 016-7200</div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Service area
                  </span>
                  <div className="text-slate-700 font-medium">Downtown, Riverside, Northside</div>
                </div>
              </div>
            </div>

            {/* Offered Services */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm text-xs">
              <h3 className="font-semibold text-slate-800 text-sm mb-3">Offered services</h3>
              <div className="space-y-2.5 text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-medium">Garden maintenance</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-medium">Yard waste collection</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-medium">Landscaping & planting</span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-slate-400 text-[11px]">
                Monday–Saturday · 08:00–18:00
              </div>
            </div>
          </div>

          {/* Right: Stats, Recent Jobs, Activity */}
          <div className="lg:col-span-2 space-y-6">
            {/* 3 Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed jobs</span>
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-2">186</div>
                <div className="text-xs text-blue-600 font-medium mt-1">↑ 24 this month</div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average rating</span>
                  <Star className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-2">4.9 / 5</div>
                <div className="text-xs text-slate-500 mt-1">Based on 142 reviews</div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">On-time completion</span>
                  <Clock className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-2">98%</div>
                <div className="text-xs text-emerald-600 font-medium mt-1">↑ 2% vs last month</div>
              </div>
            </div>

            {/* Recent Jobs Table */}
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-semibold text-slate-800 text-sm">Recent jobs</h3>
                <Link to="/requests" className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1">
                  <span>View all jobs</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 text-slate-500 font-semibold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
                    <tr>
                      <th className="py-3 px-5">Booking</th>
                      <th className="py-3 px-5">Citizen / Service</th>
                      <th className="py-3 px-5">Date</th>
                      <th className="py-3 px-5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5 font-mono font-semibold text-blue-600">
                        #BK-2087
                      </td>
                      <td className="py-3 px-5">
                        <div className="font-semibold text-slate-900">Sarah Chen</div>
                        <div className="text-slate-400 text-[11px]">Garden maintenance</div>
                      </td>
                      <td className="py-3 px-5 text-slate-600 font-medium">
                        03 Nov 2026
                      </td>
                      <td className="py-3 px-5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                          Scheduled
                        </span>
                      </td>
                    </tr>

                    <tr className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5 font-mono font-semibold text-blue-600">
                        #BK-2083
                      </td>
                      <td className="py-3 px-5">
                        <div className="font-semibold text-slate-900">Sarah Chen</div>
                        <div className="text-slate-400 text-[11px]">Yard waste collection</div>
                      </td>
                      <td className="py-3 px-5 text-slate-600 font-medium">
                        02 Nov 2026
                      </td>
                      <td className="py-3 px-5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          Completed
                        </span>
                      </td>
                    </tr>

                    <tr className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-5 font-mono font-semibold text-blue-600">
                        #BK-2079
                      </td>
                      <td className="py-3 px-5">
                        <div className="font-semibold text-slate-900">Aisha Patel</div>
                        <div className="text-slate-400 text-[11px]">Landscaping & planting</div>
                      </td>
                      <td className="py-3 px-5 text-slate-600 font-medium">
                        02 Nov 2026
                      </td>
                      <td className="py-3 px-5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                          In progress
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Activity & Communication */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-4">
              <h3 className="font-semibold text-slate-800 text-sm">Activity & communication</h3>
              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 flex-shrink-0"></div>
                  <div>
                    <div className="font-semibold text-slate-900">Completed yard waste collection · #BK-2083</div>
                    <div className="text-slate-500 mt-0.5">Completion confirmed by Sarah Chen. Rated 5 out of 5.</div>
                    <div className="text-[10px] text-slate-400 mt-1">Today, 09:15</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-slate-300 mt-1.5 flex-shrink-0"></div>
                  <div>
                    <div className="font-semibold text-slate-900">Confirmed tomorrow's garden maintenance · #BK-2087</div>
                    <div className="text-slate-500 mt-0.5">Maya Torres confirmed the 10:00–12:00 arrival window.</div>
                    <div className="text-[10px] text-slate-400 mt-1">Yesterday</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-slate-300 mt-1.5 flex-shrink-0"></div>
                  <div>
                    <div className="font-semibold text-slate-900">Monthly performance report received</div>
                    <div className="text-slate-500 mt-0.5">98% on-time completion across 24 jobs in October.</div>
                    <div className="text-[10px] text-slate-400 mt-1">01 Nov 2026</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

