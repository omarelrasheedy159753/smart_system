import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout'
import { ArrowLeft, Mail, Phone, Home, ShieldCheck, Loader2, Calendar, MapPin, MessageSquare, FileText, Eye } from 'lucide-react'
import { getCitizenData, citizenDocumentUrl } from '../api/adminApi'
import { initials, avatarColor, shortDate, dateTime, relativeDay, ACCOUNT_STATUS, BOOKING_STATUS, citizenCode } from '../utils/format'

const ISSUE_STATUS = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved', closed: 'Closed' }
const MESSAGE_STATUS = { open: 'Open', in_review: 'In review', resolved: 'Resolved' }

function Section({ title, count, children, empty }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="p-4 border-b border-slate-100"><h3 className="text-sm font-semibold text-slate-800">{title} ({count})</h3></div>
      {count ? children : <p className="p-6 text-center text-xs text-slate-400">{empty}</p>}
    </div>
  )
}

export default function CitizenDetail() {
  const { id } = useParams()
  const [result, setResult] = useState({ id: null, data: null, error: '' })

  useEffect(() => {
    let alive = true
    getCitizenData(id)
      .then((d) => { if (alive) setResult({ id, data: d, error: '' }) })
      .catch((err) => { if (alive) setResult({ id, data: null, error: err.message }) })
    return () => { alive = false }
  }, [id])
  const data = result.id === id ? result.data : null
  const error = result.id === id ? result.error : ''

  if (!data) {
    return (
      <AdminLayout>
        <Link to="/citizens" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 mb-4"><ArrowLeft className="w-3.5 h-3.5" /> Back to citizens</Link>
        {error ? <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>
          : <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="w-4 h-4 animate-spin" /> Loading citizen...</p>}
      </AdminLayout>
    )
  }

  const { citizen: c, bookings, issues, complaints } = data
  const st = ACCOUNT_STATUS[c.account_status] || ACCOUNT_STATUS.pending
  const stats = [
    { label: 'Service bookings', value: c.bookings, icon: Calendar },
    { label: 'Issues reported', value: c.issues, icon: MapPin },
    { label: 'Messages sent', value: c.complaints, icon: MessageSquare },
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <Link to="/citizens" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 mb-2"><ArrowLeft className="w-3.5 h-3.5" /> Back to citizens</Link>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{c.full_name}</h1>
          <p className="text-xs text-slate-500 mt-0.5">Citizens / Resident profile · {citizenCode(c)}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm">
            <div className="text-center">
              <div className={`w-20 h-20 mx-auto rounded-full font-bold text-2xl flex items-center justify-center ${avatarColor(c.citizen_id)}`}>{initials(c.full_name)}</div>
              <h2 className="text-lg font-bold text-slate-900 mt-3.5 break-words">{c.full_name}</h2>
              <span className={`inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.className}`}><span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />{st.label}</span>
            </div>
            <dl className="border-t border-slate-100 mt-5 pt-4 space-y-3 text-xs">
              <div><dt className="text-[11px] font-semibold text-slate-400">EMAIL</dt><dd className="font-medium text-slate-800 flex items-center gap-1.5 break-all"><Mail className="w-3 h-3 text-slate-400 flex-shrink-0" /> {c.email}</dd></div>
              <div><dt className="text-[11px] font-semibold text-slate-400">PHONE</dt><dd className="font-medium text-slate-800 flex items-center gap-1.5"><Phone className="w-3 h-3 text-slate-400" /> {c.phone || '—'}</dd></div>
              <div><dt className="text-[11px] font-semibold text-slate-400">UNIT NUMBER</dt><dd className="font-medium text-slate-800 flex items-center gap-1.5"><Home className="w-3 h-3 text-slate-400" /> {c.unit_number || '—'}</dd></div>
              <div><dt className="text-[11px] font-semibold text-slate-400">NATIONAL ID</dt><dd className="font-mono font-medium text-slate-800">{c.national_id_number || '— (registered before ID checks)'}</dd>
                {c.has_id_document && <dd><a href={citizenDocumentUrl(c.citizen_id)} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1 mt-0.5"><Eye className="w-3 h-3" /> View ID document</a></dd>}</div>
              <div><dt className="text-[11px] font-semibold text-slate-400">REGISTERED</dt><dd className="font-medium text-slate-800">{shortDate(c.created_at)}</dd></div>
              {c.reviewed_at && <div><dt className="text-[11px] font-semibold text-slate-400">{c.account_status === 'approved' ? 'APPROVED' : 'REVIEWED'}</dt><dd className="font-medium text-slate-800 flex items-center gap-1.5"><ShieldCheck className="w-3 h-3 text-blue-600" /> {shortDate(c.reviewed_at)}{c.reviewed_by_name ? ` by ${c.reviewed_by_name}` : ''}</dd></div>}
              {c.rejection_reason && <div><dt className="text-[11px] font-semibold text-slate-400">REJECTION REASON</dt><dd className="text-rose-700">{c.rejection_reason}</dd></div>}
              <div><dt className="text-[11px] font-semibold text-slate-400">LAST ACTIVITY</dt><dd className="font-medium text-slate-800">{c.last_activity ? relativeDay(c.last_activity) : 'No activity yet'}</dd></div>
            </dl>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-3 gap-4">
              {stats.map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
                  <div className="flex items-center justify-between"><span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{label}</span><Icon className="w-4 h-4 text-blue-600" /></div>
                  <div className="text-2xl font-bold text-slate-900 mt-1.5">{value}</div>
                </div>
              ))}
            </div>

            <Section title="Service bookings" count={bookings.length} empty="No bookings yet.">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => {
                    const bs = BOOKING_STATUS[b.status] || BOOKING_STATUS.pending
                    return (
                      <tr key={b.booking_id}>
                        <td className="py-3 px-4 font-mono font-semibold text-blue-600">#BK-{String(b.booking_id).padStart(4, '0')}</td>
                        <td className="py-3 px-4"><div className="font-medium text-slate-800">{b.service_name}</div><div className="text-[11px] text-slate-400">{b.provider_name}</div></td>
                        <td className="py-3 px-4 text-slate-700">{dateTime(b.start_time)}</td>
                        <td className="py-3 px-4"><span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${bs.className}`}><span className={`w-1.5 h-1.5 rounded-full ${bs.dot}`} />{bs.label}</span></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </Section>

            <Section title="Reported issues" count={issues.length} empty="No issues reported.">
              <div className="divide-y divide-slate-100 text-xs">
                {issues.map((i) => (
                  <Link key={i.issue_id} to="/city-issues" className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50">
                    <div className="min-w-0"><p className="font-semibold text-slate-800"><span className="font-mono text-slate-400 mr-1.5">#ISS-{String(i.issue_id).padStart(4, '0')}</span>{i.title}</p><p className="text-[11px] text-slate-400 truncate">{i.category} · {i.location || 'No address'}</p></div>
                    <div className="text-right flex-shrink-0"><p className="font-semibold text-slate-700">{ISSUE_STATUS[i.status] || i.status}</p><p className="text-[11px] text-slate-400">{relativeDay(i.created_at)}</p></div>
                  </Link>
                ))}
              </div>
            </Section>

            <Section title="Messages" count={complaints.length} empty="No messages sent.">
              <div className="divide-y divide-slate-100 text-xs">
                {complaints.map((m) => (
                  <div key={m.complaint_id} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0"><p className="font-semibold text-slate-800 truncate"><FileText className="w-3 h-3 inline mr-1 text-slate-400" />{m.subject}</p><p className="text-[11px] text-slate-400">To {m.recipient} · {relativeDay(m.created_at)}</p></div>
                    {m.recipient === 'City administration'
                      ? <Link to={`/messages/citizens/${m.complaint_id}`} className="text-blue-600 font-semibold hover:underline flex-shrink-0">{MESSAGE_STATUS[m.status]} · Open</Link>
                      : <span className="text-slate-500 flex-shrink-0">{MESSAGE_STATUS[m.status]}</span>}
                  </div>
                ))}
              </div>
            </Section>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
