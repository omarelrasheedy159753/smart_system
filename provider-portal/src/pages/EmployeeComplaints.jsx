import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Download, Lock, Send, CheckCircle2, Plus, Loader2, X } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import CitizenComplaints from '../components/CitizenComplaints'
import { getComplaints, createComplaint, respondToComplaint } from '../api/teamApi'
import { employeeInitials } from '../utils/employeeFormat'
import { downloadCsv, formatDue, toLocalInput } from '../utils/taskFormat'

const STATUS = {
  open: { label: 'Open', className: 'bg-blue-50 text-blue-600' },
  in_review: { label: 'In review', className: 'bg-indigo-50 text-indigo-600' },
  resolved: { label: 'Resolved', className: 'bg-emerald-50 text-emerald-600' },
}
const code = (c) => `CMP-${String(c.complaint_id).padStart(3, '0')}`

function LogComplaintModal({ employees, categories, onClose, onSaved }) {
  const id = useId()
  const dialog = useRef(null)
  const [form, setForm] = useState({ employee_id: '', title: '', category: categories[0] || 'Other', description: '', handled_by: '', response_due: toLocalInput(new Date(Date.now() + 86400000).toISOString()) })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const input = 'w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20'
  useEffect(() => { const el = dialog.current; el.showModal(); return () => el.close() }, [])
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setError('') }

  async function submit(e) {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    try {
      onSaved(await createComplaint({ ...form, employee_id: Number(form.employee_id), response_due: form.response_due ? new Date(form.response_due).toISOString() : null }))
    } catch (err) { setError(err.message); setSaving(false) }
  }

  return (
    <dialog ref={dialog} aria-labelledby={`${id}-t`} onCancel={(e) => { e.preventDefault(); if (!saving) onClose() }}
      className="m-auto w-[calc(100%-2rem)] max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl p-0 border border-slate-200 shadow-2xl backdrop:bg-slate-900/50">
      <form onSubmit={submit} className="p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div><h2 id={`${id}-t`} className="text-lg font-bold text-slate-900">Log a complaint</h2><p className="text-xs text-slate-500 mt-1">Record a concern an employee raised with you.</p></div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-800"><X size={20} /></button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-semibold text-slate-700">Employee *
            <select required value={form.employee_id} onChange={(e) => set('employee_id', e.target.value)} className={input}>
              <option value="">Choose employee</option>
              {employees.map((e) => <option key={e.employee_id} value={e.employee_id}>{e.full_name}</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-700">Category
            <select value={form.category} onChange={(e) => set('category', e.target.value)} className={input}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
        </div>
        <label className="block text-xs font-semibold text-slate-700">Title *<input required minLength={2} maxLength={200} value={form.title} onChange={(e) => set('title', e.target.value)} className={input} /></label>
        <label className="block text-xs font-semibold text-slate-700">What did they say? *<textarea required minLength={5} maxLength={4000} rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} className={input} /></label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-semibold text-slate-700">Handled by<input maxLength={150} value={form.handled_by} onChange={(e) => set('handled_by', e.target.value)} className={input} placeholder="Manager name" /></label>
          <label className="block text-xs font-semibold text-slate-700">Response due<input type="datetime-local" value={form.response_due} onChange={(e) => set('response_due', e.target.value)} className={input} /></label>
        </div>
        {employees.length === 0 && <p className="text-[11px] text-amber-700 bg-amber-50 rounded-lg p-2.5">Add employees in the directory first.</p>}
        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600">Cancel</button>
          <button disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold disabled:opacity-60">{saving && <Loader2 size={14} className="animate-spin" />}Log complaint</button>
        </div>
      </form>
    </dialog>
  )
}

function ComplaintDetail({ complaint, resolutionCategories, onSaved }) {
  const [reply, setReply] = useState(complaint.reply || '')
  const [status, setStatus] = useState(complaint.status === 'open' ? 'in_review' : complaint.status)
  const [category, setCategory] = useState(complaint.resolution_category || '')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const firstName = complaint.employee_name.split(' ')[0]

  async function save(nextStatus, kind) {
    if (busy) return
    setBusy(kind); setError(''); setNotice('')
    try {
      const saved = await respondToComplaint(complaint.complaint_id, { reply: reply.trim() || null, status: nextStatus, resolution_category: category || null })
      onSaved(saved)
      setStatus(saved.status === 'open' ? 'in_review' : saved.status)
      setNotice(kind === 'resolve' ? 'Complaint marked resolved.' : 'Reply saved.')
    } catch (err) { setError(err.message) } finally { setBusy('') }
  }

  const select = 'w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white text-slate-900'
  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div><h2 className="text-lg font-bold text-slate-900">{complaint.title}</h2><p className="text-xs text-slate-400 mt-1">{code(complaint)} · Submitted {formatDue(complaint.created_at)}</p></div>
          <span className={`text-xs font-semibold px-3 py-1 rounded-lg ${STATUS[complaint.status].className}`}>{STATUS[complaint.status].label}</span>
        </div>
        <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
          <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">{employeeInitials(complaint.employee_name)}</div>
          <div><p className="text-sm font-bold text-slate-900">{complaint.employee_name}</p><p className="text-xs text-slate-500">{complaint.employee_role}{complaint.employee_team ? ` · ${complaint.employee_team}` : ''}</p></div>
        </div>
        <p className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 whitespace-pre-wrap">{complaint.description}</p>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2">
          <div><dt className="text-slate-400 uppercase text-[10px] font-semibold">Category</dt><dd className="font-semibold text-slate-800 mt-1">{complaint.category}</dd></div>
          <div><dt className="text-slate-400 uppercase text-[10px] font-semibold">Handled by</dt><dd className="font-semibold text-slate-800 mt-1">{complaint.handled_by || 'Not assigned'}</dd></div>
          <div><dt className="text-slate-400 uppercase text-[10px] font-semibold">Response due</dt><dd className={`font-semibold mt-1 ${complaint.status !== 'resolved' && complaint.response_due && new Date(complaint.response_due) < new Date() ? 'text-rose-600' : 'text-slate-800'}`}>{complaint.response_due ? formatDue(complaint.response_due) : 'Not set'}</dd></div>
        </dl>
        <p className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-3 border-t border-slate-100"><Lock size={12} /> Confidential · Visible to the employee and authorized managers only.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Reply & resolution</h3>
        <label className="block text-xs font-semibold text-slate-700">Your reply
          <textarea rows={4} maxLength={4000} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={`Hi ${firstName}, thank you for raising this...`} className="w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900" />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-semibold text-slate-700">Update status
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={select}>{Object.entries(STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}</select>
          </label>
          <label className="block text-xs font-semibold text-slate-700">Resolution category
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={select}><option value="">Not set</option>{resolutionCategories.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
        </div>
        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        {notice && <p className="bg-emerald-50 text-emerald-700 rounded-lg p-3 text-xs">{notice}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button disabled={!!busy || complaint.status === 'resolved'} onClick={() => save('resolved', 'resolve')} className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-50">
            {busy === 'resolve' ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />} Mark resolved
          </button>
          <button disabled={!!busy} onClick={() => save(status, 'reply')} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold disabled:opacity-60">
            {busy === 'reply' ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Save reply
          </button>
        </div>
        <p className="text-[11px] text-slate-400">{complaint.replied_at ? `Last reply ${formatDue(complaint.replied_at)}. ` : ''}Resolution notes stay in this complaint record.</p>
      </div>
    </div>
  )
}

export default function ComplaintsPage() {
  const [params] = useSearchParams()
  const source = params.get('from') === 'employees' ? 'employees' : 'citizens'
  return (
    <ProviderLayout title="Complaints" breadcrumb={source === 'employees' ? 'Employees' : 'Citizens'}>
      <div className="space-y-6 max-w-7xl">
        {source === 'citizens' ? <CitizenComplaints /> : <EmployeeComplaints />}
      </div>
    </ProviderLayout>
  )
}

function EmployeeComplaints() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [order, setOrder] = useState('newest')
  const [selectedId, setSelectedId] = useState(null)
  const [logging, setLogging] = useState(false)

  const load = useCallback(async () => {
    try { setData(await getComplaints()); setError('') } catch (err) { setError(err.message) }
  }, [])
  useEffect(() => { load() }, [load])

  function upsert(saved) {
    setData((d) => {
      const exists = d.complaints.some((c) => c.complaint_id === saved.complaint_id)
      const complaints = exists ? d.complaints.map((c) => (c.complaint_id === saved.complaint_id ? saved : c)) : [saved, ...d.complaints]
      const count = (s) => complaints.filter((c) => c.status === s).length
      return { ...d, complaints, counts: { all: complaints.length, open: count('open'), in_review: count('in_review'), resolved: count('resolved') } }
    })
  }

  const complaints = data?.complaints || []
  const q = search.trim().toLowerCase()
  const visible = complaints
    .filter((c) => (tab === 'all' || c.status === tab)
      && (!q || [c.title, c.employee_name, c.category, code(c)].some((v) => v.toLowerCase().includes(q))))
    .sort((a, b) => (order === 'newest' ? -1 : 1) * (new Date(a.created_at) - new Date(b.created_at)))
  const selected = complaints.find((c) => c.complaint_id === selectedId) || visible[0] || null

  function exportCsv() {
    downloadCsv('employee-complaints.csv', [
      ['ID', 'Submitted', 'Employee', 'Role', 'Title', 'Category', 'Status', 'Handled by', 'Response due', 'Reply', 'Resolution', 'Resolved'],
      ...complaints.map((c) => [code(c), c.created_at, c.employee_name, c.employee_role, c.title, c.category, STATUS[c.status].label, c.handled_by, c.response_due, c.reply, c.resolution_category, c.resolved_at]),
    ])
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Employee complaints</h1>
            <p className="text-xs text-slate-500 mt-1">Listen to your team, respond thoughtfully and track every resolution.</p>
          </div>
          <div className="flex gap-2">
            <button disabled={!complaints.length} onClick={exportCsv} className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-50"><Download size={14} /> Export records</button>
            <button onClick={() => setLogging(true)} className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"><Plus size={14} /> Log complaint</button>
          </div>
        </div>

        <div className="flex gap-6 border-b border-slate-200 text-sm">
          {[['all', 'All complaints'], ['open', 'Open'], ['in_review', 'In review'], ['resolved', 'Resolved']].map(([v, label]) => (
            <button key={v} onClick={() => setTab(v)} className={`pb-3 -mb-px border-b-2 ${tab === v ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500'}`}>
              {label} {data ? data.counts[v] : ''}
            </button>
          ))}
        </div>

        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        {!data && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading complaints...</p>}

        {data && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Complaint inbox</h2>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search complaints" className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
              </div>
              <select aria-label="Order" value={order} onChange={(e) => setOrder(e.target.value)} className="text-xs text-slate-700 bg-transparent border-0 p-0">
                <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
              </select>
              <div className="space-y-2">
                {visible.map((c) => (
                  <button key={c.complaint_id} onClick={() => setSelectedId(c.complaint_id)}
                    className={`w-full text-left rounded-xl border p-4 ${selected?.complaint_id === c.complaint_id ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">{code(c)} · {formatDue(c.created_at)}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${STATUS[c.status].className}`}>{STATUS[c.status].label}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 mt-1.5">{c.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{c.employee_name}</p>
                  </button>
                ))}
                {visible.length === 0 && <p className="text-xs text-slate-400 py-4 text-center">{complaints.length ? 'No complaints match.' : 'No complaints yet. Use “Log complaint” when an employee raises a concern.'}</p>}
              </div>
            </div>
            <div className="lg:col-span-3">
              {selected
                ? <ComplaintDetail key={selected.complaint_id} complaint={selected} resolutionCategories={data.resolution_categories} onSaved={upsert} />
                : <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-xs text-slate-400">Select a complaint to read and reply.</div>}
            </div>
          </div>
        )}
      </div>
      {logging && data && (
        <LogComplaintModal
          categories={data.categories}
          onClose={() => setLogging(false)}
          onSaved={(c) => { upsert(c); setSelectedId(c.complaint_id); setTab('all'); setLogging(false) }}
        />
      )}
    </>
  )
}
