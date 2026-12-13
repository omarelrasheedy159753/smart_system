import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Loader2, UserCheck, AlertTriangle, CheckCircle2, Clock, RefreshCw, ExternalLink, Camera, Users } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import IssueLocationMap from '../components/IssueLocationMap'
import IssuePhotos from '../components/IssuePhotos'
import { getIssues, getAvailability, assignIssue, issueFileUrl, evidenceFileUrl } from '../api/issuesApi'
import { formatDue, toLocalInput, TASK_PRIORITIES } from '../utils/taskFormat'

// What the provider sees for an issue follows what its employees reported:
//   nobody assigned -> New, assigned but nobody started -> Assigned,
//   someone started -> In progress, everyone done (issue resolved/closed) -> Done
const STATUS = {
  new: { label: 'New', className: 'bg-blue-50 text-blue-600' },
  assigned: { label: 'Assigned', className: 'bg-slate-100 text-slate-600' },
  in_progress: { label: 'In progress', className: 'bg-amber-50 text-amber-700' },
  done: { label: 'Done', className: 'bg-emerald-50 text-emerald-700' },
}
const TASK_STATUS = { todo: 'Assigned', in_progress: 'In progress', in_review: 'In progress', completed: 'Done', cancelled: 'Cancelled' }
function issueStatus(issue) {
  if (['resolved', 'closed'].includes(issue.status)) return 'done'
  const team = issue.assignments.filter((a) => a.status !== 'cancelled')
  if (!team.length) return 'new'
  if (team.every((a) => a.status === 'completed')) return 'done'
  return team.some((a) => a.status !== 'todo') ? 'in_progress' : 'assigned'
}
const isDone = (issue) => issueStatus(issue) === 'done'
const code = (issue) => `ISS-${String(issue.issue_id).padStart(4, '0')}`
const timeOnly = (value) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }).format(new Date(value))
const windowLabel = (start, end) => `${formatDue(start)} → ${timeOnly(end)}`

// Next full hour, two hours long
function defaultWindow() {
  const start = new Date()
  start.setMinutes(0, 0, 0)
  start.setHours(start.getHours() + 1)
  return { start: toLocalInput(start.toISOString()), end: toLocalInput(new Date(start.getTime() + 2 * 3600000).toISOString()) }
}

function AssignPanel({ issue, onAssigned }) {
  const current = issue.assignments.filter((a) => !['completed', 'cancelled'].includes(a.status))
  const first = current[0]
  const [form, setForm] = useState(() => {
    const fallback = defaultWindow()
    return {
      start: first?.start_at ? toLocalInput(first.start_at) : fallback.start,
      end: first?.end_at ? toLocalInput(first.end_at) : fallback.end,
      priority: first?.priority || 'medium',
      note: '',
      employee_ids: current.map((a) => a.employee_id),
    }
  })
  const [team, setTeam] = useState(null)
  const [teamError, setTeamError] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [conflicts, setConflicts] = useState([])
  const [notice, setNotice] = useState('')

  const startIso = form.start ? new Date(form.start).toISOString() : ''
  const endIso = form.end ? new Date(form.end).toISOString() : ''
  const windowValid = startIso && endIso && new Date(endIso) > new Date(startIso)

  // Re-check everyone's schedule whenever the time window changes
  useEffect(() => {
    if (!windowValid) return undefined
    const controller = new AbortController()
    const timer = setTimeout(() => {
      getAvailability({ start_at: startIso, end_at: endIso, issue_id: issue.issue_id }, controller.signal)
        .then((employees) => { setTeam(employees); setTeamError('') })
        .catch((err) => { if (!controller.signal.aborted) setTeamError(err.message) })
    }, 300)
    return () => { clearTimeout(timer); controller.abort() }
  }, [startIso, endIso, windowValid, issue.issue_id])

  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setError(''); setConflicts([]); setNotice('') }
  const toggle = (id) => set('employee_ids', form.employee_ids.includes(id) ? form.employee_ids.filter((x) => x !== id) : [...form.employee_ids, id])

  const selectedBusy = (team || []).filter((e) => form.employee_ids.includes(e.employee_id) && e.busy.length)

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    if (!windowValid) { setError('The end time must be after the start time.'); return }
    if (!form.employee_ids.length) { setError('Choose at least one employee.'); return }
    setSaving(true); setError(''); setConflicts([]); setNotice('')
    try {
      const saved = await assignIssue(issue.issue_id, {
        employee_ids: form.employee_ids, start_at: startIso, end_at: endIso, priority: form.priority, note: form.note,
      })
      onAssigned(saved)
      setNotice(`Assigned to ${saved.assignments.map((a) => a.employee_name).join(', ')}. The work now shows in their tasks.`)
    } catch (err) {
      setError(err.message)
      setConflicts(err.data?.conflicts || [])
    } finally { setSaving(false) }
  }

  const input = 'w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20'
  const closed = isDone(issue)

  if (closed) {
    return <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-500 flex items-center gap-2"><CheckCircle2 size={16} className="text-emerald-600" /> This issue is done. No more assignments are needed.</div>
  }

  return (
    <form onSubmit={submit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900">{current.length ? 'Change assignment' : 'Assign employees'}</h3>
        <p className="text-xs text-slate-500 mt-1">Pick when the work happens and who does it. Each employee gets a task with this time window.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block text-xs font-semibold text-slate-700">Start
          <input type="datetime-local" required value={form.start} onChange={(e) => set('start', e.target.value)} className={input} />
        </label>
        <label className="block text-xs font-semibold text-slate-700">End
          <input type="datetime-local" required value={form.end} min={form.start} onChange={(e) => set('end', e.target.value)} className={input} />
        </label>
      </div>
      {!windowValid && form.start && form.end && <p className="text-xs text-rose-600">The end time must be after the start time.</p>}

      <fieldset>
        <legend className="text-xs font-semibold text-slate-700 mb-2">Employees</legend>
        {teamError && <p role="alert" className="text-xs text-rose-700 mb-2">{teamError}</p>}
        {!team && !teamError && <p className="text-xs text-slate-400 flex items-center gap-2"><Loader2 size={13} className="animate-spin" /> Checking schedules...</p>}
        {team && team.length === 0 && <p className="text-xs text-amber-700 bg-amber-50 rounded-lg p-2.5">Add active employees in the <Link to="/employees/directory" className="underline">directory</Link> first.</p>}
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {(team || []).map((e) => {
            const checked = form.employee_ids.includes(e.employee_id)
            const busy = e.busy.length > 0
            return (
              <label key={e.employee_id} className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer ${checked ? (busy ? 'border-rose-300 bg-rose-50/40' : 'border-blue-400 bg-blue-50/40') : 'border-slate-200 hover:border-slate-300'}`}>
                <input type="checkbox" checked={checked} onChange={() => toggle(e.employee_id)} className="mt-0.5 accent-blue-600" />
                <span className="flex-1 min-w-0">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{e.full_name} <span className="text-[11px] font-normal text-slate-400">#{e.employee_id} · {e.job_title}</span></span>
                    {busy
                      ? <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-600 shrink-0">Busy</span>
                      : <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 shrink-0">Free</span>}
                  </span>
                  {e.busy.map((b) => (
                    <span key={`${b.kind}-${b.ref_id}`} className="block text-[11px] text-rose-600 mt-1">
                      Has {b.kind === 'booking' ? 'a booking' : 'work'} {windowLabel(b.start_at, b.end_at)}: {b.title}
                    </span>
                  ))}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <label className="block text-xs font-semibold text-slate-700">Priority
          <select value={form.priority} onChange={(e) => set('priority', e.target.value)} className={input}>
            {Object.entries(TASK_PRIORITIES).map(([v, p]) => <option key={v} value={v}>{p.label}</option>)}
          </select>
        </label>
        <label className="block sm:col-span-2 text-xs font-semibold text-slate-700">Note for the employees
          <input maxLength={2000} value={form.note} onChange={(e) => set('note', e.target.value)} className={input} placeholder="Tools to bring, access instructions..." />
        </label>
      </div>

      {selectedBusy.length > 0 && (
        <p className="flex items-start gap-2 bg-amber-50 text-amber-800 rounded-lg p-3 text-xs">
          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
          {selectedBusy.map((e) => `${e.full_name} (#${e.employee_id})`).join(', ')} already {selectedBusy.length === 1 ? 'has' : 'have'} work at this time. Pick another time or another employee.
        </p>
      )}
      {error && (
        <div role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs space-y-1">
          {conflicts.length ? conflicts.map((c, i) => (
            <p key={i}><strong>{c.employee_name} (#{c.employee_id})</strong> already has {c.kind === 'booking' ? 'a booking' : 'work'} {windowLabel(c.start_at, c.end_at)} ({c.title}).</p>
          )) : <p>{error}</p>}
        </div>
      )}
      {notice && <p className="bg-emerald-50 text-emerald-700 rounded-lg p-3 text-xs">{notice}</p>}

      <div className="flex justify-end">
        <button disabled={saving || !windowValid} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold disabled:opacity-60">
          {saving ? <Loader2 size={14} className="animate-spin" /> : <UserCheck size={14} />}
          {current.length ? 'Save assignment' : 'Assign'}
        </button>
      </div>
    </form>
  )
}

function IssueDetail({ issue, onAssigned }) {
  const mapUrl = issue.latitude != null && issue.longitude != null
    ? `https://www.openstreetmap.org/?mlat=${issue.latitude}&mlon=${issue.longitude}#map=17/${issue.latitude}/${issue.longitude}`
    : null
  const active = issue.assignments.filter((a) => a.status !== 'cancelled')
  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] text-slate-400">{code(issue)} · Reported {formatDue(issue.created_at)}</p>
            <h2 className="text-lg font-bold text-slate-900 mt-1">{issue.title || issue.issue_category}</h2>
          </div>
          <span className={`text-xs font-semibold px-3 py-1 rounded-lg shrink-0 ${STATUS[issueStatus(issue)].className}`}>{STATUS[issueStatus(issue)].label}</span>
        </div>
        <p className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 whitespace-pre-wrap">{issue.description}</p>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div><dt className="text-slate-400 uppercase text-[10px] font-semibold">Type</dt><dd className="font-semibold text-slate-800 mt-1 capitalize">{issue.issue_type} issue · {issue.issue_category}</dd></div>
          <div><dt className="text-slate-400 uppercase text-[10px] font-semibold">Reported by</dt><dd className="font-semibold text-slate-800 mt-1">{issue.citizen_name || 'Citizen'}</dd></div>
        </dl>
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900"><MapPin size={13} /> Location</h3>
          <div className="flex flex-wrap items-start justify-between gap-2 text-xs">
            <div>
              <p className="font-semibold text-slate-800">{issue.location}</p>
              {issue.latitude != null && <p className="text-[11px] text-slate-400 mt-0.5">{Number(issue.latitude).toFixed(5)}, {Number(issue.longitude).toFixed(5)}</p>}
            </div>
            {mapUrl && <a href={mapUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600">Open in maps <ExternalLink size={11} /></a>}
          </div>
          <IssueLocationMap latitude={issue.latitude} longitude={issue.longitude} />
        </div>
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-900"><Camera size={13} /> Photos from the citizen {issue.images.length > 0 && <span className="font-normal text-slate-400">({issue.images.length})</span>}</h3>
          <IssuePhotos images={issue.images} urlFor={(image) => issueFileUrl(issue.issue_id, image.image_id)} />
        </div>
        {active.length > 0 && (
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-900 mb-2">Assigned team</h3>
            <ul className="space-y-2">
              {active.map((a) => (
                <li key={a.task_id} className={`text-xs rounded-lg px-3 py-2 ${a.status === 'completed' ? 'bg-emerald-50/60 border border-emerald-100' : 'bg-slate-50'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800">{a.employee_name} <span className="font-normal text-slate-400">#{a.employee_id}</span></span>
                    <span className="flex items-center gap-1 text-slate-500"><Clock size={12} />{a.start_at ? windowLabel(a.start_at, a.end_at) : 'No time set'}</span>
                    {a.status === 'completed'
                      ? <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700"><CheckCircle2 size={12} />Done{a.completed_at ? ` · ${formatDue(a.completed_at)}` : ''}</span>
                      : <span className={`text-[10px] font-semibold ${a.status === 'todo' ? 'text-slate-600' : 'text-amber-700'}`}>{TASK_STATUS[a.status]}</span>}
                  </div>
                  {a.employee_note && <p className="mt-2 text-slate-600 whitespace-pre-wrap"><span className="text-slate-400">Work notes: </span>{a.employee_note}</p>}
                  {a.evidence?.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-700"><Camera size={12} /> Completion photos <span className="font-normal text-slate-400">({a.evidence.length})</span></p>
                      <IssuePhotos images={a.evidence} urlFor={(image) => evidenceFileUrl(a.task_id, image.image_id)} alt={`Photo of the finished work by ${a.employee_name}`} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <AssignPanel issue={issue} onAssigned={onAssigned} />
    </div>
  )
}

const WORK_STATUS = {
  todo: { label: 'Assigned', className: 'bg-slate-100 text-slate-600' },
  in_progress: { label: 'In progress', className: 'bg-amber-50 text-amber-700' },
  in_review: { label: 'In progress', className: 'bg-amber-50 text-amber-700' },
  completed: { label: 'Done', className: 'bg-emerald-50 text-emerald-700' },
}
const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

// Everything each employee was given from citizen issues: what is waiting, in progress and done
function EmployeeWork({ issues, onOpen }) {
  const [who, setWho] = useState('all')
  const [show, setShow] = useState('all')
  const people = useMemo(() => {
    const map = new Map()
    for (const issue of issues) {
      for (const a of issue.assignments) {
        if (a.status === 'cancelled') continue
        if (!map.has(a.employee_id)) map.set(a.employee_id, { employee_id: a.employee_id, name: a.employee_name || `Employee #${a.employee_id}`, work: [] })
        map.get(a.employee_id).work.push({ ...a, issue })
      }
    }
    const order = { in_progress: 0, in_review: 1, todo: 2, completed: 3 }
    const when = (a) => new Date(a.completed_at || a.start_at || 0).getTime()
    return [...map.values()]
      .map((p) => ({ ...p, work: p.work.sort((x, y) => order[x.status] - order[y.status] || when(y) - when(x)) }))
      .sort((x, y) => x.name.localeCompare(y.name))
  }, [issues])

  if (!people.length) return <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-xs text-slate-400">No employee has been assigned to a citizen issue yet.</div>
  const listed = people.filter((p) => who === 'all' || String(p.employee_id) === who)
  const matches = (a) => show === 'all'
    || (show === 'done' ? a.status === 'completed' : show === 'active' ? ['in_progress', 'in_review'].includes(a.status) : a.status === 'todo')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <select aria-label="Employee" value={who} onChange={(e) => setWho(e.target.value)} className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-700 bg-white">
          <option value="all">All employees ({people.length})</option>
          {people.map((p) => <option key={p.employee_id} value={p.employee_id}>{p.name}</option>)}
        </select>
        <select aria-label="Work status" value={show} onChange={(e) => setShow(e.target.value)} className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-700 bg-white">
          <option value="all">All work</option>
          <option value="todo">Assigned (not started)</option>
          <option value="active">In progress</option>
          <option value="done">Done</option>
        </select>
      </div>
      {listed.map((p) => {
        const count = (statuses) => p.work.filter((a) => statuses.includes(a.status)).length
        const work = p.work.filter(matches)
        return (
          <section key={p.employee_id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">{initials(p.name)}</span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{p.name} <span className="font-normal text-slate-400">#{p.employee_id}</span></h3>
                  <p className="text-[11px] text-slate-500">{p.work.length} issue task{p.work.length === 1 ? '' : 's'}</p>
                </div>
              </div>
              <div className="flex gap-2 text-[11px] font-semibold">
                <span className="px-2 py-1 rounded bg-slate-100 text-slate-600">Assigned {count(['todo'])}</span>
                <span className="px-2 py-1 rounded bg-amber-50 text-amber-700">In progress {count(['in_progress', 'in_review'])}</span>
                <span className="px-2 py-1 rounded bg-emerald-50 text-emerald-700">Done {count(['completed'])}</span>
              </div>
            </div>
            {work.length === 0 && <p className="text-xs text-slate-400">Nothing here for this filter.</p>}
            <ul className="space-y-2">
              {work.map((a) => (
                <li key={a.task_id} className={`rounded-lg border px-4 py-3 text-xs space-y-2 ${a.status === 'completed' ? 'border-emerald-100 bg-emerald-50/40' : 'border-slate-200'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button type="button" onClick={() => onOpen(a.issue)} className="text-left hover:underline">
                      <span className="text-slate-400">{code(a.issue)} · {a.issue.issue_type === 'home' ? 'Home' : 'City'} issue</span>
                      <span className="block text-sm font-bold text-slate-900">{a.issue.title || a.issue.issue_category}</span>
                    </button>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${WORK_STATUS[a.status]?.className || ''}`}>{WORK_STATUS[a.status]?.label || a.status}</span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500">
                    <span className="flex items-center gap-1"><MapPin size={11} />{a.issue.location}</span>
                    <span className="flex items-center gap-1"><Clock size={11} />{a.start_at ? windowLabel(a.start_at, a.end_at) : 'No time set'}</span>
                    {a.completed_at && <span className="flex items-center gap-1 text-emerald-700 font-semibold"><CheckCircle2 size={11} />Done {formatDue(a.completed_at)}</span>}
                  </div>
                  {a.employee_note && <p className="text-slate-600 whitespace-pre-wrap"><span className="text-slate-400">Work notes: </span>{a.employee_note}</p>}
                  {a.evidence?.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-700"><Camera size={12} /> Completion photos <span className="font-normal text-slate-400">({a.evidence.length})</span></p>
                      <IssuePhotos images={a.evidence} urlFor={(image) => evidenceFileUrl(a.task_id, image.image_id)} alt={`Photo of the finished work by ${p.name}`} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export default function CitizenIssues() {
  const [issues, setIssues] = useState(null)
  const [error, setError] = useState('')
  const [type, setType] = useState('work') // work | done | employees
  const [kind, setKind] = useState('all') // all | city | home
  const [status, setStatus] = useState('active')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  // Live view: reload every second while the browser tab is visible. The list only
  // re-renders when something changed, so forms and maps on the page are not disturbed.
  const loading = useRef(false)
  const last = useRef('')
  const load = useCallback(async () => {
    if (loading.current) return
    loading.current = true
    try {
      const data = await getIssues()
      const text = JSON.stringify(data)
      if (text !== last.current) { last.current = text; setIssues(data) }
      setError('')
    } catch (err) { setError(err.message) }
    finally { loading.current = false }
  }, [])
  useEffect(() => {
    load()
    const timer = setInterval(() => { if (!document.hidden) load() }, 1000)
    return () => clearInterval(timer)
  }, [load])

  const ofType = useMemo(() => (issues || []).filter((i) => (type === 'done') === isDone(i)), [issues, type])
  const q = search.trim().toLowerCase()
  const visible = ofType.filter((i) => (kind === 'all' || i.issue_type === kind)
    && (type === 'done' || status === 'active' || issueStatus(i) === status)
    && (!q || [i.title, i.issue_category, i.location, i.citizen_name, code(i)].some((v) => (v || '').toLowerCase().includes(q))))
  const selected = visible.find((i) => i.issue_id === selectedId) || visible[0] || null
  const countStatus = (s) => (issues || []).filter((i) => issueStatus(i) === s).length

  // Jump from the employee view to an issue in its own tab
  function openIssue(issue) {
    setType(isDone(issue) ? 'done' : 'work')
    setKind('all')
    setStatus('active')
    setSearch('')
    setSelectedId(issue.issue_id)
  }

  function replace(saved) {
    setIssues((list) => list.map((i) => (i.issue_id === saved.issue_id ? saved : i)))
  }

  return (
    <ProviderLayout title="Citizen issues" breadcrumb="Citizens">
      <div className="space-y-6 max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Citizen issues</h1>
            <p className="text-xs text-slate-500 mt-1">City and home problems reported by citizens. Assign your team and schedule the work.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-semibold"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />Live · updates every second</span>
            <button onClick={load} className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"><RefreshCw size={14} /> Refresh</button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[['New', countStatus('new'), 'text-blue-600'], ['Assigned', countStatus('assigned'), 'text-slate-700'],
            ['In progress', countStatus('in_progress'), 'text-amber-600'], ['Done', countStatus('done'), 'text-emerald-600']].map(([label, value, color]) => (
            <div key={label} className="bg-white rounded-xl border border-slate-200 p-4">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
              <div className={`text-2xl font-bold mt-1 ${color}`}>{issues ? value : '–'}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-6 border-b border-slate-200 text-sm">
          {[['work', 'Needs work', AlertTriangle, (issues || []).filter((i) => !isDone(i)).length],
            ['done', 'Done', CheckCircle2, (issues || []).filter(isDone).length], ['employees', 'By employee', Users, null]].map(([v, label, Icon, n]) => (
            <button key={v} onClick={() => { setType(v); setSelectedId(null) }} className={`flex items-center gap-1.5 pb-3 -mb-px border-b-2 ${type === v ? 'border-blue-600 text-blue-600 font-semibold' : 'border-transparent text-slate-500'}`}>
              <Icon size={15} /> {label} {issues && n != null ? n : ''}
            </button>
          ))}
        </div>

        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        {!issues && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading issues...</p>}

        {issues && type === 'employees' && <EmployeeWork issues={issues} onOpen={openIssue} />}

        {issues && type !== 'employees' && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, place, citizen or ISS-…" className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" />
              </div>
              <div className="flex gap-2">
                <div role="group" aria-label="Issue type" className="flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs font-semibold shrink-0">
                  {[['all', 'All'], ['city', 'City'], ['home', 'Home']].map(([v, label]) => (
                    <button key={v} type="button" aria-pressed={kind === v} onClick={() => setKind(v)}
                      className={`px-3 py-1 rounded-md ${kind === v ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>{label}</button>
                  ))}
                </div>
                {type === 'work' && <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="flex-1 min-w-0 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-700 bg-white">
                  <option value="active">All open</option>
                  <option value="new">New</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In progress</option>
                </select>}
              </div>
              <div className="space-y-2 max-h-[640px] overflow-y-auto">
                {visible.map((i) => {
                  const people = i.assignments.filter((a) => a.status !== 'cancelled')
                  return (
                    <button key={i.issue_id} onClick={() => setSelectedId(i.issue_id)}
                      className={`w-full text-left rounded-xl border p-4 ${selected?.issue_id === i.issue_id ? 'border-blue-500 bg-blue-50/30' : 'border-slate-200 hover:border-slate-300'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">{code(i)} · {formatDue(i.created_at)}</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${STATUS[issueStatus(i)].className}`}>{STATUS[issueStatus(i)].label}</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 mt-1.5">{i.title || i.issue_category}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{i.issue_category}</p>
                      <p className="flex items-center gap-1 text-[11px] text-slate-500 mt-1.5"><MapPin size={11} className="shrink-0" /><span className="truncate flex-1">{i.location}</span>
                        {i.images.length > 0 && <span className="flex items-center gap-0.5 shrink-0 text-slate-500"><Camera size={11} /> {i.images.length}</span>}</p>
                      <p className="text-[11px] mt-1.5 text-slate-500">
                        {people.length ? <>Assigned: <span className="font-semibold text-slate-700">{people.map((a) => a.employee_name).join(', ')}</span></> : <span className="text-amber-700 font-semibold">Not assigned</span>}
                      </p>
                    </button>
                  )
                })}
                {visible.length === 0 && <p className="text-xs text-slate-400 py-6 text-center">{ofType.length ? 'No issues match.' : type === 'done' ? 'No issues are done yet.' : 'No issues need work right now.'}</p>}
              </div>
            </div>
            <div className="lg:col-span-3">
              {selected
                ? <IssueDetail key={selected.issue_id} issue={selected} onAssigned={replace} />
                : <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center text-xs text-slate-400">Select an issue to see details and assign it.</div>}
            </div>
          </div>
        )}
      </div>
    </ProviderLayout>
  )
}
