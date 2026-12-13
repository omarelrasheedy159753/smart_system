import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import {
  ArrowLeft, CheckCircle2, XCircle, Clock, FileText, ShieldCheck, Eye, Building, UserCheck,
  AlertTriangle, Loader2, Mail, Phone, Inbox, Send,
} from 'lucide-react'
import {
  getCitizenApplications, approveCitizen, rejectCitizen, resendDecisionEmail, citizenDocumentUrl,
} from '../api/adminApi'

const TZ = 'Africa/Cairo'
const appCode = (a) => `APP-${String(a.citizen_id).padStart(4, '0')}`
const initials = (name) => (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

function ago(iso) {
  if (!iso) return ''
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.round(mins / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.round(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}
const fullDate = (iso) => iso ? new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso)) : '—'

const STATUS_BADGE = {
  pending: ['Awaiting approval', 'bg-amber-50 text-amber-700'],
  approved: ['Approved', 'bg-emerald-50 text-emerald-700'],
  rejected: ['Rejected', 'bg-rose-50 text-rose-700'],
}

function DocumentPreview({ application }) {
  const url = citizenDocumentUrl(application.citizen_id)
  const isImage = application.document_mime?.startsWith('image/')
  if (!application.document_id) {
    return <div className="h-40 bg-white border border-dashed border-rose-200 rounded-lg flex items-center justify-center text-rose-500 text-xs">No document uploaded</div>
  }
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {isImage
        ? <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={`National ID of ${application.full_name}`} className="w-full h-40 object-contain bg-slate-50" /></a>
        : <div className="h-40 flex flex-col items-center justify-center text-slate-400 text-xs"><FileText className="w-8 h-8 text-blue-400 mb-1" /> PDF document</div>}
      <div className="flex items-center justify-between px-3 py-2 border-t border-slate-100 text-[11px]">
        <span className="text-slate-500 truncate">{application.document_name}</span>
        <a href={url} target="_blank" rel="noreferrer" className="text-blue-600 font-semibold hover:underline flex items-center gap-1 flex-shrink-0">
          <Eye className="w-3 h-3" /> Open full size
        </a>
      </div>
    </div>
  )
}

export default function CitizenApprovals() {
  const [status, setStatus] = useState('pending')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState(null) // { kind: 'success' | 'warning', text }
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')

  const load = useCallback(async () => {
    try { setData(await getCitizenApplications(status)); setError('') } catch (err) { setError(err.message) }
  }, [status])

  useEffect(() => {
    setData(null)
    load()
    const timer = setInterval(load, 20000)
    return () => clearInterval(timer)
  }, [load])

  const applications = data?.applications || []
  const active = applications.find((a) => a.citizen_id === selectedId) || applications[0] || null

  useEffect(() => { setRejecting(false); setReason('') }, [active?.citizen_id])

  function report(result, verb) {
    const { application, email } = result
    if (email.sent) {
      const where = email.via === 'outbox' ? ' (development mode: saved in backend/outbox as an .eml file)' : ''
      setNotice({ kind: 'success', text: `${application.full_name} was ${verb}. E-mail sent to ${email.to}${where}.` })
    } else {
      setNotice({ kind: 'warning', text: `${application.full_name} was ${verb}, but ${email.error}` })
    }
  }

  async function act(kind) {
    if (!active || busy) return
    setBusy(kind); setNotice(null)
    try {
      const result = kind === 'approve' ? await approveCitizen(active.citizen_id) : await rejectCitizen(active.citizen_id, reason.trim())
      report(result, kind === 'approve' ? 'approved and can now log in' : 'rejected')
      setSelectedId(null)
      await load()
    } catch (err) {
      setNotice({ kind: 'warning', text: err.message })
      await load()
    } finally { setBusy('') }
  }

  async function resend() {
    if (!active || busy) return
    setBusy('resend'); setNotice(null)
    try {
      const result = await resendDecisionEmail(active.citizen_id)
      report(result, active.account_status)
      await load()
    } catch (err) { setNotice({ kind: 'warning', text: err.message }) } finally { setBusy('') }
  }

  const counts = data?.counts
  const tabs = [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <Link to="/citizens" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to directory
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Citizen approvals</h1>
          <p className="text-sm text-slate-500 mt-1">
            New citizens cannot log in until you check their national ID and unit details and approve them. They are e-mailed the decision.
          </p>
        </div>

        {notice && (
          <div role="status" className={`p-3 rounded-lg text-xs font-semibold flex items-center justify-between gap-3 border ${notice.kind === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
            <span>{notice.text}</span>
            <button onClick={() => setNotice(null)} aria-label="Dismiss" className="font-bold">✕</button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-amber-200/80 p-4 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Pending Review</span>
              <div className="text-2xl font-bold text-slate-900 mt-1">{counts ? counts.pending : '–'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Waiting to log in</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600"><Clock className="w-5 h-5" /></div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Approved this month</span>
              <div className="text-2xl font-bold text-emerald-600 mt-1">{counts ? counts.approved_this_month : '–'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Accounts activated</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600"><CheckCircle2 className="w-5 h-5" /></div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rejected</span>
              <div className="text-2xl font-bold text-rose-600 mt-1">{counts ? counts.rejected : '–'}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Invalid details or documents</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center text-rose-600"><XCircle className="w-5 h-5" /></div>
          </div>
        </div>

        <div className="flex gap-6 border-b border-slate-200 text-xs font-medium">
          {tabs.map(([v, label]) => (
            <button key={v} onClick={() => { setStatus(v); setSelectedId(null) }}
              className={`py-3 -mb-px border-b-2 ${status === v ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
              {label}
            </button>
          ))}
        </div>

        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        {!data && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading applications...</p>}

        {data && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800">
                  {status === 'pending' ? 'Registration queue' : status === 'approved' ? 'Approved citizens' : 'Rejected applications'} ({applications.length})
                </h2>
                <span className="text-[11px] text-slate-400 font-medium">{status === 'pending' ? 'Oldest first' : 'Latest decision first'}</span>
              </div>
              <div className="divide-y divide-slate-100 overflow-y-auto max-h-[640px]">
                {applications.map((a) => {
                  const isSelected = a.citizen_id === active?.citizen_id
                  return (
                    <button key={a.citizen_id} onClick={() => setSelectedId(a.citizen_id)}
                      className={`w-full text-left p-4 border-l-4 ${isSelected ? 'bg-blue-50/60 border-l-blue-600' : 'hover:bg-slate-50/70 border-l-transparent'}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs flex-shrink-0">{initials(a.full_name)}</div>
                          <div className="min-w-0">
                            <h3 className="font-semibold text-slate-900 text-xs truncate">{a.full_name}</h3>
                            <div className="text-[11px] text-slate-500">Unit {a.unit_number || '—'} · {appCode(a)}</div>
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">{ago(status === 'pending' ? a.created_at : a.reviewed_at)}</span>
                      </div>
                      <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        <span>National ID {a.document_id ? 'uploaded' : 'missing'}</span>
                        <span>•</span>
                        {a.checks_passed
                          ? <span className="text-emerald-600 font-semibold">All checks passed</span>
                          : <span className="text-amber-600 font-semibold">{a.checks.filter((c) => !c.ok).length} check(s) need attention</span>}
                      </div>
                    </button>
                  )
                })}
                {applications.length === 0 && (
                  <div className="p-10 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                    <Inbox className="w-6 h-6 text-slate-300" />
                    {status === 'pending' ? 'No registrations are waiting. New citizen sign-ups appear here.' : 'Nothing here yet.'}
                  </div>
                )}
              </div>
            </div>

            {active ? (
              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-6">
                <div className="flex items-start justify-between border-b border-slate-100 pb-4 gap-3">
                  <div>
                    <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                      {active.account_status === 'pending' ? 'Reviewing application' : 'Application'} #{appCode(active)}
                    </span>
                    <h2 className="text-xl font-bold text-slate-900 mt-0.5">{active.full_name}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Submitted {ago(active.created_at)}
                      {active.reviewed_at && ` · ${active.account_status === 'approved' ? 'Approved' : 'Rejected'} ${fullDate(active.reviewed_at)}${active.reviewed_by_name ? ` by ${active.reviewed_by_name}` : ''}`}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${STATUS_BADGE[active.account_status][1]}`}>{STATUS_BADGE[active.account_status][0]}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">NATIONAL ID NUMBER</span>
                    <p className="font-mono font-medium text-slate-800">{active.national_id_number || '—'}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">DATE OF BIRTH (FROM ID)</span>
                    <p className="font-medium text-slate-800">{active.birth_date ? `${fullDate(active.birth_date)} · ${active.age} years` : '—'}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">UNIT NUMBER</span>
                    <p className="font-medium text-slate-800">{active.unit_number || '—'}</p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">PHONE NUMBER</span>
                    <p className="font-medium text-slate-800 flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {active.phone || '—'}</p>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[11px] font-semibold text-slate-400 block mb-0.5">EMAIL ADDRESS</span>
                    <p className="font-medium text-slate-800 flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" /> {active.email}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Identity & residency proof</h3>
                  <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                      <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-blue-600" /> National ID card</span>
                      <span className="text-[10px] text-slate-400 font-mono">{active.national_id_number}</span>
                    </div>
                    <DocumentPreview application={active} />
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-emerald-600" /> Check that the name and number on the card match the application.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 text-xs space-y-2">
                  <span className="font-semibold text-slate-700 block">System verification checks:</span>
                  <div className="space-y-1.5 text-slate-600">
                    {active.checks.map((c) => (
                      <div key={c.key} className="flex items-center gap-2">
                        {c.ok
                          ? <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          : <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />}
                        <span>{c.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {active.account_status === 'rejected' && active.rejection_reason && (
                  <div className="bg-rose-50 border border-rose-100 rounded-lg p-3 text-xs text-rose-800">
                    <span className="font-semibold">Rejection reason:</span> {active.rejection_reason}
                  </div>
                )}

                {active.account_status === 'pending' ? (
                  <div className="pt-2 border-t border-slate-100 space-y-3">
                    {rejecting && (
                      <div className="space-y-2">
                        <label htmlFor="reject-reason" className="text-xs font-semibold text-slate-700">Reason (sent to the citizen)</label>
                        <textarea id="reject-reason" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)}
                          placeholder="e.g. The national ID photo is unreadable. Please register again with a clear scan."
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20" />
                      </div>
                    )}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                      {rejecting ? (
                        <div className="flex gap-2 w-full sm:w-auto">
                          <button onClick={() => setRejecting(false)} disabled={!!busy} className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold">Cancel</button>
                          <button onClick={() => act('reject')} disabled={!!busy || reason.trim().length < 3}
                            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold disabled:opacity-50 flex items-center gap-1.5">
                            {busy === 'reject' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />} Reject & e-mail citizen
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => setRejecting(true)} disabled={!!busy}
                          className="w-full sm:w-auto px-4 py-2 border border-rose-300 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold">
                          Reject application
                        </button>
                      )}
                      {!rejecting && (
                        <button onClick={() => act('approve')} disabled={!!busy}
                          className="w-full sm:w-auto px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-60">
                          {busy === 'approve' ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCheck className="w-4 h-4" />}
                          Approve & send e-mail
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                    <span className="text-slate-500">
                      {active.decision_email_sent_at ? `Decision e-mailed ${fullDate(active.decision_email_sent_at)}.` : 'The decision e-mail has not been sent.'}
                    </span>
                    <button onClick={resend} disabled={!!busy} className="px-3.5 py-2 border border-slate-200 rounded-lg font-semibold text-slate-700 flex items-center gap-1.5 disabled:opacity-50">
                      {busy === 'resend' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />} Resend e-mail
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="lg:col-span-7 bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-xs text-slate-400">
                Select an application to review it.
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
