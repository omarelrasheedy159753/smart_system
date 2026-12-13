import { useEffect, useId, useRef, useState } from 'react'
import { Loader2, Trash2, X } from 'lucide-react'
import { saveTask, deleteTask } from '../api/tasksApi'
import { TASK_PRIORITIES, TASK_STATUSES, toLocalInput } from '../utils/taskFormat'
import IssuePhotos from './IssuePhotos'
import { evidenceFileUrl } from '../api/issuesApi'

// Create or edit a task. `defaults` pre-fills a new task (e.g. status from the column, employee from a profile).
export default function TaskFormModal({ task, defaults = {}, employees, bookings = [], onClose, onSaved, onDeleted }) {
  const id = useId()
  const dialog = useRef(null)
  const [form, setForm] = useState(() => ({
    title: task?.title || defaults.title || '',
    description: task?.description || defaults.description || '',
    employee_id: task?.employee_id ? String(task.employee_id) : defaults.employee_id ? String(defaults.employee_id) : '',
    priority: task?.priority || 'medium',
    status: task?.status || defaults.status || 'todo',
    progress: task?.progress ?? 0,
    due_at: toLocalInput(task?.due_at || defaults.due_at),
    booking_id: String(task?.booking_id || defaults.booking_id || ''),
  }))
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const input = 'w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'

  useEffect(() => {
    const previous = document.activeElement
    const element = dialog.current
    element.showModal()
    return () => { element.close(); previous?.focus() }
  }, [])

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy('save')
    try {
      onSaved(await saveTask({
        ...form,
        employee_id: form.employee_id ? Number(form.employee_id) : null,
        booking_id: form.booking_id ? Number(form.booking_id) : null,
        progress: Number(form.progress),
        // datetime-local is in the browser's time; send an absolute time
        due_at: form.due_at ? new Date(form.due_at).toISOString() : null,
      }, task?.task_id))
    } catch (err) { setError(err.message); setBusy('') }
  }

  async function remove() {
    if (busy || !window.confirm(`Delete the task "${task.title}"? This cannot be undone.`)) return
    setBusy('delete')
    try { await deleteTask(task.task_id); onDeleted(task.task_id) }
    catch (err) { setError(err.message); setBusy('') }
  }

  const activeEmployees = employees.filter((e) => e.account_status === 'active' || String(e.employee_id) === form.employee_id)

  return (
    <dialog ref={dialog} aria-labelledby={`${id}-title`} onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}
      className="m-auto w-[calc(100%-2rem)] max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl p-0 border border-slate-200 shadow-2xl backdrop:bg-slate-900/50">
      <form onSubmit={submit} className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={`${id}-title`} className="text-lg font-bold text-slate-900">{task ? 'Edit task' : 'Create task'}</h2>
            <p className="text-xs text-slate-500 mt-1">Assign work to a team member and track it on the board.</p>
          </div>
          <button type="button" disabled={!!busy} onClick={onClose} aria-label="Close task form" className="text-slate-400 hover:text-slate-800"><X size={20} /></button>
        </div>

        <label className="block text-xs font-semibold text-slate-700">Title *
          <input value={form.title} onChange={(e) => setField('title', e.target.value)} required minLength={2} maxLength={200} className={input} autoFocus />
        </label>
        <label className="block text-xs font-semibold text-slate-700">Description
          <textarea rows={3} value={form.description} onChange={(e) => setField('description', e.target.value)} maxLength={2000} className={input} />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-semibold text-slate-700">Citizen booking
            <select disabled={!!task} value={form.booking_id} onChange={(event) => {
              const booking = bookings.find((item) => String(item.booking_id) === event.target.value)
              setForm((current) => ({ ...current, booking_id: event.target.value,
                ...(booking ? { title: `${booking.service_name} · BK-${booking.booking_id}`,
                  description: `${booking.citizen_name}\n${booking.location}\n${booking.notes || ''}`,
                  due_at: toLocalInput(booking.start_time) } : {}) }))
            }} className={`${input} bg-white disabled:bg-slate-50`}>
              <option value="">General team task</option>
              {task?.booking_id && !bookings.some((item) => item.booking_id === task.booking_id) && <option value={task.booking_id}>BK-{task.booking_id}</option>}
              {bookings.map((booking) => <option key={booking.booking_id} value={booking.booking_id}>BK-{booking.booking_id} · {booking.service_name} · {booking.citizen_name}</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-700">Assignee
            <select required={!!form.booking_id} value={form.employee_id} onChange={(e) => setField('employee_id', e.target.value)} className={`${input} bg-white`}>
              <option value="">Not assigned</option>
              {activeEmployees.map((e) => <option key={e.employee_id} value={e.employee_id}>{e.full_name} · {e.job_title}</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-700">Due date & time
            <input type="datetime-local" value={form.due_at} onChange={(e) => setField('due_at', e.target.value)} className={input} />
          </label>
          <label className="block text-xs font-semibold text-slate-700">Priority
            <select value={form.priority} onChange={(e) => setField('priority', e.target.value)} className={`${input} bg-white`}>
              {Object.entries(TASK_PRIORITIES).map(([value, p]) => <option key={value} value={value}>{p.label}</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold text-slate-700">Status
            <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={`${input} bg-white`}>
              {TASK_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
        </div>

        {form.status !== 'completed' && form.status !== 'todo' && (
          <label className="block text-xs font-semibold text-slate-700">Progress: {form.progress}%
            <input type="range" min={0} max={100} step={5} value={form.progress} onChange={(e) => setField('progress', Number(e.target.value))} className="w-full mt-2 accent-blue-600" />
          </label>
        )}

        {employees.length === 0 && <p className="text-[11px] text-amber-700 bg-amber-50 rounded-lg p-2.5">Add employees in the directory to assign tasks to them.</p>}
        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        {task?.employee_note && <div className="bg-slate-50 rounded-lg p-3 text-xs"><p className="font-semibold text-slate-700">Employee work notes</p><p className="mt-1 text-slate-500 whitespace-pre-wrap">{task.employee_note}</p></div>}
        {task?.evidence?.length > 0 && <div className="bg-emerald-50/60 border border-emerald-100 rounded-lg p-3 space-y-2"><p className="text-xs font-semibold text-slate-700">Completion photos <span className="font-normal text-slate-400">({task.evidence.length})</span></p><IssuePhotos images={task.evidence} urlFor={(image) => evidenceFileUrl(task.task_id, image.image_id)} alt={`Photo of the finished work by ${task.employee_name || 'the employee'}`} /></div>}

        <div className="flex items-center justify-between gap-3 pt-2">
          {task && !task.booking_id ? (
            <button type="button" disabled={!!busy} onClick={remove} className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700">
              {busy === 'delete' ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />} Delete
            </button>
          ) : <span />}
          <div className="flex items-center gap-3">
            <button type="button" disabled={!!busy} onClick={onClose} className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600">Cancel</button>
            <button disabled={!!busy} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold">
              {busy === 'save' && <Loader2 size={14} className="animate-spin" />}{task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  )
}
