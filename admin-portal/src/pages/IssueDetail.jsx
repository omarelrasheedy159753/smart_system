import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  User, 
  Phone, 
  Send, 
  FileText, 
  Camera, 
  ShieldCheck,
  Building2,
  HardHat
} from 'lucide-react'

export default function IssueDetail() {
  const { id } = useParams()
  const [status, setStatus] = useState('In progress')
  const [internalNote, setInternalNote] = useState('')
  const [notes, setNotes] = useState([
    {
      author: 'Alex Morgan (Admin)',
      time: '09:15 AM',
      text: 'Upgraded priority to High based on citizen photos showing deep sub-base erosion near crosswalk.'
    },
    {
      author: 'Marcus Rivera (Public Works)',
      time: '10:30 AM',
      text: 'Crew 04 inspected site. 2 warning cones deployed. Cold mix patch prep scheduled for 14:00.'
    }
  ])

  const handleAddNote = (e) => {
    e.preventDefault()
    if (!internalNote.trim()) return
    setNotes([
      ...notes,
      {
        author: 'Alex Morgan (Admin)',
        time: 'Just now',
        text: internalNote
      }
    ])
    setInternalNote('')
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                to="/city-issues"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to city issues</span>
              </Link>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Pothole on Maple Avenue</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              City Issues / Issue report · #{id || 'ISS-1042'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <select 
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 shadow-xs focus:outline-none"
            >
              <option value="New">Status: New</option>
              <option value="Under review">Status: Under review</option>
              <option value="In progress">Status: In progress</option>
              <option value="Resolved">Status: Resolved</option>
            </select>
            <button 
              onClick={() => setStatus('Resolved')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark as Resolved</span>
            </button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Main Details & Evidence (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Overview Card */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      High priority
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700">
                      • {status}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Roads & Infrastructure</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mt-2">Pothole on Maple Avenue</h2>
                </div>
                <div className="text-right text-xs text-slate-400">
                  <div>Reported today, 08:30</div>
                  <div className="text-[11px] text-slate-500 font-medium">Report #{id || 'ISS-1042'}</div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200/60 text-xs text-slate-700 leading-relaxed">
                Large pothole in the right lane heading westbound near the pedestrian crossing. Deep enough to damage vehicle rims and causing traffic to swerve into opposing lanes during morning rush hour.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    EXACT INCIDENT LOCATION
                  </span>
                  <div className="flex items-center gap-1.5 font-medium text-slate-800">
                    <MapPin className="w-4 h-4 text-rose-500 flex-shrink-0" />
                    <span>442 Maple Avenue, Riverside (near Maple & 5th)</span>
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    REPORTED BY CITIZEN
                  </span>
                  <div className="flex items-center gap-1.5 font-medium text-slate-800">
                    <User className="w-4 h-4 text-blue-500 flex-shrink-0" />
                    <Link to="/citizens/CZN-001284" className="text-blue-600 hover:underline">
                      Sarah Chen (Verified Resident)
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Photo Evidence Card */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-blue-600" />
                  <h3 className="font-semibold text-slate-800 text-sm">Citizen Evidence Photos (2)</h3>
                </div>
                <span className="text-[11px] text-slate-400">Captured via CityConnect mobile app</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100 flex flex-col">
                  <div className="h-44 bg-gradient-to-tr from-slate-300 to-slate-200 flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                    <Camera className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="text-xs font-semibold text-slate-700">Pothole_depth_view_01.jpg</span>
                    <span className="text-[11px] text-slate-400 mt-0.5">Approx. 4 inches deep, 2.5 ft diameter</span>
                  </div>
                  <div className="p-2.5 bg-white border-t border-slate-200 text-xs flex justify-between items-center">
                    <span className="text-slate-500 font-mono text-[10px]">Photo metadata: GPS tagged</span>
                    <button className="text-blue-600 font-semibold hover:underline text-[11px]">View full photo</button>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100 flex flex-col">
                  <div className="h-44 bg-gradient-to-tr from-slate-300 to-slate-200 flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                    <Camera className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="text-xs font-semibold text-slate-700">Street_context_view_02.jpg</span>
                    <span className="text-[11px] text-slate-400 mt-0.5">Westbound pedestrian crossing angle</span>
                  </div>
                  <div className="p-2.5 bg-white border-t border-slate-200 text-xs flex justify-between items-center">
                    <span className="text-slate-500 font-mono text-[10px]">Photo metadata: GPS tagged</span>
                    <button className="text-blue-600 font-semibold hover:underline text-[11px]">View full photo</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Dispatch Timeline & Notes */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <h3 className="font-semibold text-slate-800 text-sm">Internal Dispatch Notes & Timeline</h3>

              <div className="space-y-3">
                {notes.map((n, i) => (
                  <div key={i} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs space-y-1">
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>{n.author}</span>
                      <span className="text-[10px] text-slate-400 font-normal">{n.time}</span>
                    </div>
                    <p className="text-slate-600 leading-normal">{n.text}</p>
                  </div>
                ))}
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleAddNote} className="pt-2">
                <div className="relative">
                  <textarea
                    rows={2}
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    placeholder="Add an internal dispatch or inspection update..."
                    className="w-full p-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <button
                    type="submit"
                    className="absolute right-2.5 bottom-3 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Send className="w-3 h-3" />
                    <span>Post Note</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right: Assigned Crew, Department & Related (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Department Card */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-4 text-xs">
              <div className="flex items-center gap-2">
                <HardHat className="w-4 h-4 text-amber-600" />
                <h3 className="font-semibold text-slate-800 text-sm">Assigned Field Unit</h3>
              </div>

              <div className="space-y-3 pt-1">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">DEPARTMENT</span>
                  <p className="font-semibold text-slate-800">Public Works Division</p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">CREW / DISPATCH ID</span>
                  <p className="font-semibold text-slate-800">Asphalt Road Crew 04</p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">CREW SUPERVISOR</span>
                  <p className="font-semibold text-slate-800">Marcus Rivera · Field Tech</p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">DIRECT CONTACT</span>
                  <p className="text-slate-600">+1 (555) 019-3321</p>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">TARGET COMPLETION</span>
                  <p className="font-semibold text-emerald-600">Today by 16:00 EST</p>
                </div>
              </div>

              <button className="w-full mt-2 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors">
                Reassign Crew
              </button>
            </div>

            {/* Related Nearby Incidents */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-3 text-xs">
              <h3 className="font-semibold text-slate-800 text-sm">Nearby Reports in Riverside</h3>

              <div className="space-y-2.5">
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="font-semibold text-slate-800">#ISS-1035: Cracked curb edge</div>
                  <div className="text-[11px] text-slate-400">410 Maple Ave · Resolved yesterday</div>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="font-semibold text-slate-800">#ISS-0986: Streetlight flickering</div>
                  <div className="text-[11px] text-slate-400">4th & Maple · Resolved 12 Oct</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

