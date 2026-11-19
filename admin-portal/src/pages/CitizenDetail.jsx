import React from 'react'
import { useParams, Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  AlertCircle, 
  Calendar, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  Ban,
  FileText
} from 'lucide-react'

export default function CitizenDetail() {
  const { id } = useParams()

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumb & Navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                to="/citizens"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to citizens</span>
              </Link>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sarah Chen</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Citizens / Resident profile · {id || 'CZN-001284'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button className="px-3.5 py-2 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs">
              <Ban className="w-3.5 h-3.5" />
              <span>Suspend resident</span>
            </button>
            <button className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs">
              <Mail className="w-3.5 h-3.5" />
              <span>Contact citizen</span>
            </button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Citizen Profile Info Card */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm text-center">
              <div className="w-20 h-20 mx-auto rounded-full bg-indigo-100 text-indigo-700 font-bold text-2xl flex items-center justify-center border-4 border-indigo-50 shadow-inner">
                SC
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-3.5">Sarah Chen</h2>
              <div className="mt-1 flex items-center justify-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Active citizen
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700">
                  <ShieldCheck className="w-3 h-3" />
                  Verified
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-2">Riverside resident · Since Jan 2025</p>

              <div className="border-t border-slate-100 mt-5 pt-5 text-left space-y-3.5 text-xs">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Primary Address
                  </span>
                  <div className="flex items-start gap-2 text-slate-700 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span>442 Maple Avenue, Apt 4B, Riverside, Brookfield</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Email Address
                  </span>
                  <div className="flex items-center gap-2 text-slate-700 font-medium">
                    <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>sarah.chen@email.com</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Phone Number
                  </span>
                  <div className="flex items-center gap-2 text-slate-700 font-medium">
                    <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>+1 (555) 019-2834</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Identity Proof
                  </span>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200/60">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <div>
                        <div className="font-semibold text-slate-800 text-[11px]">National Identity Card</div>
                        <div className="text-[10px] text-slate-400">Verified 15 Jan 2025</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                      MATCH
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm text-xs">
              <h3 className="font-semibold text-slate-800 text-sm mb-3">Emergency Contact</h3>
              <div className="space-y-1.5">
                <div className="text-slate-900 font-semibold">David Chen (Spouse)</div>
                <div className="text-slate-500 font-medium">+1 (555) 019-2839</div>
                <div className="text-slate-400 text-[11px]">Primary contact for emergency dispatch</div>
              </div>
            </div>
          </div>

          {/* Right: Metrics, Issues & Bookings */}
          <div className="lg:col-span-2 space-y-6">
            {/* 3 Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Reports filed</span>
                  <AlertCircle className="w-4 h-4 text-blue-500" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-2">04</div>
                <div className="text-xs text-slate-500 mt-1">2 in progress · 2 resolved</div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Bookings made</span>
                  <Calendar className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-2">06</div>
                <div className="text-xs text-slate-500 mt-1">1 scheduled · 5 completed</div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Community trust</span>
                  <ShieldCheck className="w-4 h-4 text-indigo-500" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-2">98%</div>
                <div className="text-xs text-emerald-600 font-medium mt-1">Reliable citizen reporter</div>
              </div>
            </div>

            {/* Recent Issues Reported */}
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-800 text-sm">Issue Reports</h3>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                    3 recent
                  </span>
                </div>
                <Link to="/city-issues" className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1">
                  <span>View all city issues</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                <div className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 font-semibold">#ISS-1042</span>
                      <Link to="/city-issues/ISS-1042" className="font-semibold text-slate-900 hover:text-blue-600">
                        Pothole on Maple Avenue
                      </Link>
                    </div>
                    <div className="text-slate-400 text-[11px]">Reported today, 08:30 · Public Works department</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700">
                    • In progress
                  </span>
                </div>

                <div className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 font-semibold">#ISS-0986</span>
                      <span className="font-semibold text-slate-900">Streetlight flickering on 4th St</span>
                    </div>
                    <div className="text-slate-400 text-[11px]">Reported 12 Oct 2026 · Electrical Division</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                    • Resolved
                  </span>
                </div>

                <div className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 font-semibold">#ISS-0918</span>
                      <span className="font-semibold text-slate-900">Overgrown trees obstructing sidewalk</span>
                    </div>
                    <div className="text-slate-400 text-[11px]">Reported 28 Aug 2026 · Parks & Forestry</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                    • Resolved
                  </span>
                </div>
              </div>
            </div>

            {/* Service Bookings History */}
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-800 text-sm">Service Bookings</h3>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                    Last 3 bookings
                  </span>
                </div>
                <Link to="/requests" className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1">
                  <span>View all bookings</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="divide-y divide-slate-100 text-xs">
                <div className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
                  <div>
                    <div className="font-semibold text-slate-900">Garden maintenance · GreenWorks Services</div>
                    <div className="text-slate-400 text-[11px]">Booking #BK-2087 · Scheduled for 03 Nov 2026, 10:00</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700">
                    • Scheduled
                  </span>
                </div>

                <div className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
                  <div>
                    <div className="font-semibold text-slate-900">Yard waste collection · GreenWorks Services</div>
                    <div className="text-slate-400 text-[11px]">Booking #BK-2083 · Completed on 02 Nov 2026, 08:00</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                    • Completed
                  </span>
                </div>

                <div className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors">
                  <div>
                    <div className="font-semibold text-slate-900">Kitchen sink repair · ClearFlow Plumbing</div>
                    <div className="text-slate-400 text-[11px]">Booking #BK-2048 · Completed on 28 Oct 2026</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                    • Completed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

