import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  Search, 
  Eye, 
  Download,
  Building,
  UserCheck
} from 'lucide-react'

export default function CitizenApprovals() {
  const [selectedId, setSelectedId] = useState('APP-0842')
  const [decisionMessage, setDecisionMessage] = useState('')

  const applicants = [
    {
      id: 'APP-0842',
      name: 'Maya Robinson',
      district: 'Riverside',
      address: '184 River Street, Apt 3C, Riverside',
      email: 'maya.r@email.com',
      phone: '+1 (555) 014-9981',
      dob: '12 May 1994',
      time: '2 hours ago',
      idType: 'National ID Card',
      idNumber: 'ID-8849-2918',
      proofType: 'Water Utility Bill (Sep 2026)',
      initials: 'MR',
      status: 'Pending'
    },
    {
      id: 'APP-0841',
      name: 'Leo Martinez',
      district: 'Northside',
      address: '72 Oakridge Way, Northside',
      email: 'leo.m@email.com',
      phone: '+1 (555) 017-4412',
      dob: '29 Nov 1988',
      time: '4 hours ago',
      idType: 'Driver License',
      idNumber: 'DL-4481-9920',
      proofType: 'Lease Agreement',
      initials: 'LM',
      status: 'Pending'
    },
    {
      id: 'APP-0840',
      name: 'Fatima Al-Mansoor',
      district: 'Downtown',
      address: '302 Grand Avenue, Downtown',
      email: 'fatima.am@email.com',
      phone: '+1 (555) 012-6631',
      dob: '04 Jul 1996',
      time: '6 hours ago',
      idType: 'Passport',
      idNumber: 'PP-1928-0012',
      proofType: 'Electricity Bill',
      initials: 'FA',
      status: 'Pending'
    },
    {
      id: 'APP-0839',
      name: 'Robert Chen',
      district: 'West End',
      address: '55 Pine Boulevard, West End',
      email: 'robert.chen@email.com',
      phone: '+1 (555) 018-7711',
      dob: '18 Aug 1991',
      time: '1 day ago',
      idType: 'National ID Card',
      idNumber: 'ID-9912-3847',
      proofType: 'Bank Statement',
      initials: 'RC',
      status: 'Pending'
    }
  ]

  const activeApplicant = applicants.find(a => a.id === selectedId) || applicants[0]

  const handleApprove = () => {
    setDecisionMessage(`Application ${activeApplicant.id} for ${activeApplicant.name} approved successfully! Account activated.`)
    setTimeout(() => setDecisionMessage(''), 4000)
  }

  const handleReject = () => {
    setDecisionMessage(`Application ${activeApplicant.id} for ${activeApplicant.name} rejected. Notice sent.`)
    setTimeout(() => setDecisionMessage(''), 4000)
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                to="/citizens"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to directory</span>
              </Link>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Citizen approvals</h1>
            <p className="text-sm text-slate-500 mt-1">
              Review new citizen registrations, verify residency documents and approve accounts.
            </p>
          </div>
        </div>

        {decisionMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center justify-between">
            <span>{decisionMessage}</span>
            <button onClick={() => setDecisionMessage('')} className="text-emerald-700 hover:text-emerald-900 font-bold">✕</button>
          </div>
        )}

        {/* 3 Status Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-amber-200/80 p-4 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Pending Review</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">24</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Requires verification</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Approved this month</span>
              <div className="text-2xl font-bold text-emerald-600 mt-1">156</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Successfully activated</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rejected</span>
              <div className="text-2xl font-bold text-rose-600 mt-1">08</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Invalid documentation</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600">
              <XCircle className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Split Verification Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Applications List (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-800">Registration queue (24)</h2>
              <span className="text-[11px] text-slate-400 font-medium">Sorted by oldest</span>
            </div>

            <div className="divide-y divide-slate-100 overflow-y-auto max-h-[600px]">
              {applicants.map((a) => {
                const isSelected = a.id === selectedId
                return (
                  <div
                    key={a.id}
                    onClick={() => setSelectedId(a.id)}
                    className={`p-4 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-blue-50/60 border-l-4 border-l-blue-600'
                        : 'hover:bg-slate-50/70 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs">
                          {a.initials}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 text-xs">{a.name}</h3>
                          <div className="text-[11px] text-slate-500">{a.district} · {a.id}</div>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">{a.time}</span>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
                      <FileText className="w-3.5 h-3.5 text-slate-400" />
                      <span>{a.idType}</span>
                      <span>•</span>
                      <span>{a.proofType}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right Column: Review Details & Document Inspector (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-6">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                  Reviewing Application #{activeApplicant.id}
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-0.5">{activeApplicant.name}</h2>
                <p className="text-xs text-slate-400 mt-0.5">Submitted {activeApplicant.time}</p>
              </div>

              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                Awaiting approval
              </span>
            </div>

            {/* Applicant Profile Information */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">RESIDENTIAL ADDRESS</span>
                <p className="font-medium text-slate-800">{activeApplicant.address}</p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">DATE OF BIRTH</span>
                <p className="font-medium text-slate-800">{activeApplicant.dob}</p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">EMAIL ADDRESS</span>
                <p className="font-medium text-slate-800">{activeApplicant.email}</p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">PHONE NUMBER</span>
                <p className="font-medium text-slate-800">{activeApplicant.phone}</p>
              </div>
            </div>

            {/* Uploaded Documents Showcase */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Residency & Identity Proofs
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* ID Proof Card */}
                <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                      <span>{activeApplicant.idType}</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{activeApplicant.idNumber}</span>
                  </div>
                  <div className="h-28 bg-white border border-slate-200 rounded-lg flex flex-col items-center justify-center text-slate-400 text-xs">
                    <FileText className="w-7 h-7 text-blue-400 mb-1" />
                    <span>ID_Front_Scan.pdf</span>
                    <button className="mt-1 text-[11px] text-blue-600 font-semibold hover:underline flex items-center gap-1">
                      <Eye className="w-3 h-3" /> Preview Document
                    </button>
                  </div>
                </div>

                {/* Address Proof Card */}
                <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                    <span className="flex items-center gap-1.5">
                      <Building className="w-4 h-4 text-emerald-600" />
                      <span>Proof of Address</span>
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold">Verified issuer</span>
                  </div>
                  <div className="h-28 bg-white border border-slate-200 rounded-lg flex flex-col items-center justify-center text-slate-400 text-xs">
                    <FileText className="w-7 h-7 text-emerald-500 mb-1" />
                    <span>{activeApplicant.proofType}</span>
                    <button className="mt-1 text-[11px] text-blue-600 font-semibold hover:underline flex items-center gap-1">
                      <Eye className="w-3 h-3" /> Preview Document
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 text-xs space-y-2">
              <span className="font-semibold text-slate-700 block">System Verification Checks:</span>
              <div className="space-y-1.5 text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Applicant name matches official registry database records.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Residential address is inside Brookfield municipal boundaries.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>No duplicate identity credentials or pending sanctions found.</span>
                </div>
              </div>
            </div>

            {/* Decision Actions */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
              <button 
                onClick={handleReject}
                className="w-full sm:w-auto px-4 py-2 border border-rose-300 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold transition-colors"
              >
                Reject application
              </button>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button className="w-full sm:w-auto px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-semibold transition-colors">
                  Request more info
                </button>
                <button 
                  onClick={handleApprove}
                  className="w-full sm:w-auto px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Approve & Activate</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

