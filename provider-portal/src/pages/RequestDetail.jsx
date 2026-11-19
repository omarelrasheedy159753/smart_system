import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Check, 
  MapPin, 
  Paperclip, 
  Upload, 
  Calendar, 
  UserCheck, 
  FileText, 
  Clock, 
  Mail, 
  CheckCircle2 
} from 'lucide-react'

export default function RequestDetail() {
  const navigate = useNavigate()

  return (
    <ProviderLayout title="Request REQ-2048" breadcrumb="Services">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Request REQ-2048</h1>
            <p className="text-xs text-slate-500 mt-1">
              Incoming requests / Accessible shuttle · Received 2 Nov 2026 at 09:12
            </p>
          </div>
          <div className="flex items-center space-x-2.5">
            <button 
              onClick={() => navigate('/services/requests')}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors shadow-2xs"
            >
              Reject
            </button>
            <button 
              onClick={() => navigate('/services/calendar')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition-colors shadow-2xs"
            >
              <Check className="w-4 h-4" />
              <span>Accept request</span>
            </button>
          </div>
        </div>

        {/* Two Columns Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Accessible shuttle card */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm">
                    MP
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-bold text-slate-900">Maya Patel</h3>
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-semibold rounded">
                        Verified citizen
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">maya.patel@email.com · +1 415 555 0188</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded">
                  New request
                </span>
              </div>

              {/* Trip details grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pickup</div>
                  <div className="font-semibold text-slate-900 mt-1">18 Willow St, North Harbor</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Destination</div>
                  <div className="font-semibold text-slate-900 mt-1">Westside Clinic</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Requested time</div>
                  <div className="font-semibold text-slate-900 mt-1">2 Nov · 10:30 AM</div>
                </div>
              </div>

              {/* Map representation */}
              <div className="h-56 rounded-xl border border-slate-200 map-grid relative overflow-hidden flex items-center justify-center">
                {/* SVG Route Line */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <path
                    d="M 120 150 L 250 150 L 250 80 L 420 80"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Pickup pin */}
                <div className="absolute left-[110px] top-[138px] flex flex-col items-center">
                  <div className="w-5 h-5 bg-blue-600 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white">
                    <MapPin className="w-3 h-3" />
                  </div>
                  <span className="text-[9px] font-bold bg-white/95 px-1.5 py-0.5 rounded shadow mt-1 text-slate-800">
                    Pickup
                  </span>
                </div>

                {/* Destination pin */}
                <div className="absolute left-[410px] top-[68px] flex flex-col items-center">
                  <div className="w-5 h-5 bg-emerald-600 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white">
                    <MapPin className="w-3 h-3" />
                  </div>
                  <span className="text-[9px] font-bold bg-white/95 px-1.5 py-0.5 rounded shadow mt-1 text-slate-800">
                    Clinic
                  </span>
                </div>

                {/* Scale */}
                <div className="absolute bottom-3 left-4 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-medium text-slate-600 shadow-2xs">
                  500 m
                </div>
              </div>

              {/* Note */}
              <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                Wheelchair-accessible pickup for a medical appointment. One passenger and one companion. Please call on arrival.
              </div>
            </div>

            {/* Notes & files */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Notes & files</h3>
                <button className="text-xs text-blue-600 font-semibold hover:underline">
                  Add note
                </button>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 font-semibold flex items-center justify-center text-[11px] shrink-0">
                  EW
                </div>
                <div>
                  <div className="font-semibold text-slate-900">Emma Wilson · 09:20</div>
                  <p className="text-slate-600 mt-1">
                    Confirmed ramp access at the Willow Street entrance. Allow 10 minutes for boarding.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg text-xs">
                <div className="flex items-center space-x-2.5">
                  <Paperclip className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-slate-800">Pickup instructions.pdf</span>
                  <span className="text-slate-400">· 240 KB</span>
                </div>
                <button className="text-xs text-blue-600 font-semibold flex items-center space-x-1 hover:underline">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload file</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column (1/3) */}
          <div className="space-y-6">
            {/* Manage request */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Manage request</h3>

              <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Current status</span>
                <span className="px-2 py-0.5 bg-blue-50 text-blue-600 font-semibold rounded text-[11px]">
                  New
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Appointment</label>
                  <input
                    type="text"
                    defaultValue="02 Nov 2026 · 10:30 AM"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium text-slate-800 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Assign employee</label>
                  <input
                    type="text"
                    defaultValue="Daniel Brooks · Driver"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium text-slate-800 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center justify-center space-x-1.5 transition-colors">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Schedule</span>
                  </button>
                  <button className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-semibold transition-colors">
                    Assign
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-semibold transition-colors">
                    Update status
                  </button>
                  <button className="px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-semibold flex items-center justify-center space-x-1 transition-colors">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Complete</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Request timeline */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Request timeline</h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Request received</div>
                    <div className="text-[11px] text-slate-500">2 Nov · 09:12 · Maya Patel</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Citizen details verified</div>
                    <div className="text-[11px] text-slate-500">2 Nov · 09:14 · CityConnect</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">Note added</div>
                    <div className="text-[11px] text-slate-500">2 Nov · 09:20 · Emma Wilson</div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
                Next step: accept and confirm the appointment.
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

