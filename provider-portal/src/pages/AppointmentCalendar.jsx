import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Clock, 
  User, 
  Car, 
  MapPin 
} from 'lucide-react'

export default function AppointmentCalendar() {
  const [view, setView] = useState('Week')

  const timeSlots = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'
  ]

  return (
    <ProviderLayout title="Calendar" breadcrumb="Services">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Appointment calendar</h1>
            <p className="text-xs text-slate-500 mt-1">Plan pickups and keep your service appointments on schedule.</p>
          </div>
          <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
            <Plus className="w-3.5 h-3.5" />
            <span>New appointment</span>
          </button>
        </div>

        {/* Controls Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center space-x-3">
            <button className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-700">
              Today
            </button>
            <div className="flex items-center space-x-1">
              <button className="p-1 hover:bg-slate-100 rounded text-slate-500">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-800 px-2">2 – 6 November 2026</span>
              <button className="p-1 hover:bg-slate-100 rounded text-slate-500">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <select className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>All employees</option>
              <option>Daniel Brooks</option>
              <option>Marcus Reed</option>
            </select>

            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600">
              <button 
                onClick={() => setView('Day')}
                className={`px-3 py-1 rounded-md transition-colors ${view === 'Day' ? 'bg-blue-600 text-white' : 'hover:text-slate-900'}`}
              >
                Day
              </button>
              <button 
                onClick={() => setView('Week')}
                className={`px-3 py-1 rounded-md transition-colors ${view === 'Week' ? 'bg-blue-600 text-white font-semibold' : 'hover:text-slate-900'}`}
              >
                Week
              </button>
              <button 
                onClick={() => setView('Month')}
                className={`px-3 py-1 rounded-md transition-colors ${view === 'Month' ? 'bg-blue-600 text-white' : 'hover:text-slate-900'}`}
              >
                Month
              </button>
            </div>
          </div>
        </div>

        {/* Calendar and Sidebar Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Calendar Weekly Grid (3 cols) */}
          <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs">
                    <th className="py-2.5 px-3 text-left font-medium text-slate-400 w-16">GMT-8</th>
                    <th className="py-2.5 px-3 text-center font-bold text-blue-600 border-l border-slate-100">MON 02</th>
                    <th className="py-2.5 px-3 text-center font-semibold text-slate-600 border-l border-slate-100">TUE 03</th>
                    <th className="py-2.5 px-3 text-center font-semibold text-slate-600 border-l border-slate-100">WED 04</th>
                    <th className="py-2.5 px-3 text-center font-semibold text-slate-600 border-l border-slate-100">THU 05</th>
                    <th className="py-2.5 px-3 text-center font-semibold text-slate-600 border-l border-slate-100">FRI 06</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {timeSlots.map((time, idx) => (
                    <tr key={idx} className="h-16">
                      <td className="py-2 px-3 text-slate-400 font-medium align-top text-[11px]">{time}</td>
                      
                      {/* Mon */}
                      <td className="border-l border-slate-100 p-1 align-top relative">
                        {time === '10:00' && (
                          <div className="bg-blue-600 text-white p-2 rounded-lg text-[11px] shadow-sm cursor-pointer border border-blue-500">
                            <div className="font-bold">10:30 · Maya Patel</div>
                            <div className="text-[10px] text-blue-100">Accessible · Tentative</div>
                          </div>
                        )}
                        {time === '11:00' && (
                          <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-1.5 rounded-lg text-[10px] mt-2">
                            <div className="font-semibold">11:15 · Elena García</div>
                            <div className="text-emerald-700">Airport connection</div>
                          </div>
                        )}
                        {time === '14:00' && (
                          <div className="bg-sky-50 text-sky-800 border border-sky-200 p-1.5 rounded-lg text-[10px]">
                            <div className="font-semibold">14:00 · James Wilson</div>
                            <div className="text-sky-700">Group · Tentative</div>
                          </div>
                        )}
                      </td>

                      {/* Tue */}
                      <td className="border-l border-slate-100 p-1 align-top relative">
                        {time === '11:00' && (
                          <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-1.5 rounded-lg text-[10px]">
                            <div className="font-semibold">11:00 · Olivia Chen</div>
                            <div className="text-emerald-700">Accessible shuttle</div>
                          </div>
                        )}
                      </td>

                      {/* Wed */}
                      <td className="border-l border-slate-100 p-1 align-top relative">
                        {time === '09:00' && (
                          <div className="bg-sky-50 text-sky-800 border border-sky-200 p-1.5 rounded-lg text-[10px] mt-4">
                            <div className="font-semibold">09:30 · Liam Brooks</div>
                            <div className="text-sky-700">Group transfer</div>
                          </div>
                        )}
                      </td>

                      {/* Thu */}
                      <td className="border-l border-slate-100 p-1 align-top relative">
                        {time === '13:00' && (
                          <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-1.5 rounded-lg text-[10px]">
                            <div className="font-semibold">13:00 · Sofia Martinez</div>
                            <div className="text-emerald-700">Airport connection</div>
                          </div>
                        )}
                      </td>

                      {/* Fri */}
                      <td className="border-l border-slate-100 p-1 align-top relative">
                        {time === '11:00' && (
                          <div className="bg-sky-50 text-sky-800 border border-sky-200 p-1.5 rounded-lg text-[10px]">
                            <div className="font-semibold">11:00 · Ethan Davis</div>
                            <div className="text-sky-700">Community shuttle</div>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 bg-blue-600 rounded"></span>
                <span>Accessible shuttle</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 bg-emerald-400 rounded"></span>
                <span>Airport connection</span>
              </div>
              <div className="text-slate-400">Tentative = awaiting acceptance</div>
            </div>
          </div>

          {/* Right Selected Appointment Detail Card */}
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-5 space-y-5">
            <div>
              <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
                Tentative · Today, 10:30 AM
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-2">Accessible shuttle</h3>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                MP
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Maya Patel</h4>
                <p className="text-[11px] text-slate-500">REQ-2048</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pickup</span>
                <p className="font-semibold text-slate-800 mt-0.5">18 Willow St</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Destination</span>
                <p className="font-semibold text-slate-800 mt-0.5">Westside Clinic</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Proposed driver / vehicle</span>
                <p className="font-semibold text-slate-800 mt-0.5">Daniel Brooks · BUS-104</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Duration</span>
                <p className="font-semibold text-slate-800 mt-0.5">10:30–11:15 AM · 45 min</p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors shadow-2xs">
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Reschedule</span>
              </button>
              <Link
                to="/services/requests/REQ-2048"
                className="w-full py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold text-center block transition-colors"
              >
                View request
              </Link>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

