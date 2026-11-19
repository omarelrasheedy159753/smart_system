import React, { useState } from 'react'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Download, 
  Search, 
  ChevronDown, 
  Lock, 
  CheckCircle2, 
  Send 
} from 'lucide-react'

export default function EmployeeComplaints() {
  const [activeTab, setActiveTab] = useState('all')
  const [selectedId, setSelectedId] = useState('CMP-008')
  const [replyText, setReplyText] = useState(
    "Hi Marcus, thank you for raising this. I'll review this week's rotation with Priya and share an updated schedule by tomorrow morning."
  )

  const complaints = [
    {
      id: 'CMP-008',
      date: 'Today · 08:15',
      title: 'Shift allocation concern',
      employee: 'Marcus Reed',
      role: 'Bus driver · R-08 Central line',
      initials: 'MR',
      status: 'Open',
      desc: "I've been assigned four consecutive closing shifts this week. Could we review the rotation so evening duties are shared more evenly? I'm happy to discuss an alternative schedule with dispatch.",
      category: 'Scheduling & workload',
      assignedTo: 'Alex Morgan',
      due: '3 Nov · 08:15 AM',
    },
    {
      id: 'CMP-007',
      date: '1 Nov · 14:20',
      title: 'Break room facilities',
      employee: 'Luis Santos',
      role: 'Bus driver · R-21 Airport',
      initials: 'LS',
      status: 'In review',
      desc: 'The refrigerator in the depot break room has not been cooling properly over the weekend.',
      category: 'Workplace facilities',
      assignedTo: 'Alex Morgan',
      due: '2 Nov · 14:20 PM',
    },
    {
      id: 'CMP-006',
      date: '31 Oct · 10:30',
      title: 'Uniform reimbursement',
      employee: 'Daniel Brooks',
      role: 'Bus driver · R-12 Harbor loop',
      initials: 'DB',
      status: 'Resolved',
      desc: 'Submitted receipts for safety footwear reimbursement.',
      category: 'Payroll & expenses',
      assignedTo: 'Alex Morgan',
      due: 'Completed',
    },
    {
      id: 'CMP-005',
      date: '30 Oct · 16:10',
      title: 'Equipment replacement',
      employee: 'Sophie Turner',
      role: 'Fleet technician',
      initials: 'ST',
      status: 'In review',
      desc: 'Diagnostic scanner unit 2 needs replacement battery module.',
      category: 'Tools & equipment',
      assignedTo: 'Alex Morgan',
      due: '4 Nov · 16:10 PM',
    },
  ]

  const selectedComplaint = complaints.find((c) => c.id === selectedId) || complaints[0]

  return (
    <ProviderLayout title="Complaints" breadcrumb="Employees">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Employee complaints</h1>
            <p className="text-xs text-slate-500 mt-1">
              Listen to your team, respond thoughtfully and track every resolution.
            </p>
          </div>
          <button className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs">
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export records</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 text-xs font-medium space-x-6">
          <button
            onClick={() => setActiveTab('all')}
            className={`pb-3 relative transition-colors ${
              activeTab === 'all' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            All complaints 8
            {activeTab === 'all' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
          </button>
          <button
            onClick={() => setActiveTab('open')}
            className={`pb-3 relative transition-colors ${
              activeTab === 'open' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Open 3
            {activeTab === 'open' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
          </button>
          <button
            onClick={() => setActiveTab('in-review')}
            className={`pb-3 relative transition-colors ${
              activeTab === 'in-review' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            In review 2
            {activeTab === 'in-review' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
          </button>
          <button
            onClick={() => setActiveTab('resolved')}
            className={`pb-3 relative transition-colors ${
              activeTab === 'resolved' ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Resolved 3
            {activeTab === 'resolved' && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded"></span>}
          </button>
        </div>

        {/* 2 Columns Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column: Complaint Inbox (1 col) */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900">Complaint inbox</h3>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search complaints"
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Newest first</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </div>

            <div className="space-y-2.5">
              {complaints.map((c) => {
                const isSelected = selectedId === c.id
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50/20 shadow-2xs'
                        : 'border-slate-200/80 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400">{c.id} · {c.date}</span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                          c.status === 'Open'
                            ? 'bg-blue-50 text-blue-600'
                            : c.status === 'In review'
                            ? 'bg-sky-50 text-sky-700'
                            : 'bg-emerald-50 text-emerald-600'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 leading-snug">{c.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">{c.employee}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right Column: Selected Complaint & Reply (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Complaint Detail Card */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{selectedComplaint.title}</h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {selectedComplaint.id} · Submitted 2 Nov 2026 at 08:15
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-blue-50 text-blue-600 font-bold text-xs rounded">
                  {selectedComplaint.status}
                </span>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                  {selectedComplaint.initials}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{selectedComplaint.employee}</h4>
                  <p className="text-[11px] text-slate-500">{selectedComplaint.role}</p>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                {selectedComplaint.desc}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Category</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedComplaint.category}</div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Assigned to</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedComplaint.assignedTo}</div>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Response due</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{selectedComplaint.due}</div>
                </div>
              </div>

              <div className="pt-2 flex items-center space-x-1.5 text-[11px] text-slate-400 border-t border-slate-100">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>Confidential · Visible to the employee and authorized managers only.</span>
              </div>
            </div>

            {/* Reply & resolution */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Reply & resolution</h3>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your reply</label>
                <textarea
                  rows="3"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 leading-relaxed"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Update status</label>
                  <input
                    type="text"
                    defaultValue="In review"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Resolution category</label>
                  <input
                    type="text"
                    defaultValue="Schedule adjustment"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button className="flex items-center space-x-1.5 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                  <span>Mark resolved</span>
                </button>
                <button className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
                  <Send className="w-3.5 h-3.5" />
                  <span>Send reply</span>
                </button>
              </div>

              <div className="text-[11px] text-slate-400 pt-1">
                Replies are shared with Marcus. Resolution notes remain in this complaint record.
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

