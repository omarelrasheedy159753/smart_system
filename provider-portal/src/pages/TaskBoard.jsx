import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Calendar, LayoutGrid, List, Loader2, AlertTriangle, Camera } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import TaskFormModal from '../components/TaskFormModal'
import { getTasks, moveTask } from '../api/tasksApi'
import { getBookings } from '../api/bookingsApi'
import { useEmployees } from '../hooks/useEmployees'
import { employeeInitials } from '../utils/employeeFormat'
import { TASK_PRIORITIES, TASK_STATUSES, formatDue, isOverdue, dueBucket } from '../utils/taskFormat'

function TaskCard({ task, onOpen, onMove }) {
  const priority = TASK_PRIORITIES[task.priority]
  const overdue = isOverdue(task)
  return (
    <div
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(task.task_id)); e.dataTransfer.effectAllowed = 'move' }}
      onClick={() => onOpen(task)}
      onKeyDown={(e) => { if (e.key === 'Enter') onOpen(task) }}
      role="button"
      tabIndex={0}
      className="bg-white p-3.5 rounded-xl border border-slate-200/90 shadow-2xs space-y-2.5 hover:border-slate-300 transition-all cursor-pointer"
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${priority.className}`}>{priority.label}</span>
        {/* Move without dragging (keyboard / touch) */}
        <select
          aria-label={`Move "${task.title}"`}
          value={task.status}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => onMove(task, e.target.value)}
          className="text-[10px] text-slate-500 bg-transparent border-0 focus:ring-0 cursor-pointer"
        >
          {TASK_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
      <div>
        <h4 className="text-xs font-bold text-slate-900 leading-snug">{task.title}</h4>
        {task.description && <p className="text-[11px] text-slate-500 mt-1 leading-normal line-clamp-2">{task.description}</p>}
        {task.booking_id && <Link onClick={(event) => event.stopPropagation()} to={`/services/requests/${task.booking_id}`} className="inline-block mt-1 text-[10px] text-blue-600">Booking BK-{task.booking_id}</Link>}
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
        <div className={`flex items-center space-x-1 ${overdue ? 'text-rose-600 font-semibold' : 'text-slate-400'}`}>
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatDue(task.due_at)}{overdue ? ' · overdue' : ''}</span>
        </div>
        {task.evidence?.length > 0 && <span title={`${task.evidence.length} completion photo(s)`} className="flex items-center gap-0.5 text-emerald-600"><Camera className="w-3.5 h-3.5" />{task.evidence.length}</span>}
        {task.employee_name ? (
          <div title={task.employee_name} className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[9px]">
            {employeeInitials(task.employee_name)}
          </div>
        ) : <span className="text-[10px] text-slate-400">Unassigned</span>}
      </div>
    </div>
  )
}

export default function TaskBoard() {
  const { employees } = useEmployees()
  const [tasks, setTasks] = useState(null)
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [assignee, setAssignee] = useState('all')
  const [priority, setPriority] = useState('all')
  const [due, setDue] = useState('all')
  const [view, setView] = useState('board')
  const [editing, setEditing] = useState(null) // { task } or { defaults }
  const [dragOver, setDragOver] = useState(null)

  const load = useCallback(async () => {
    try {
      const [work, requests] = await Promise.all([getTasks(), getBookings()])
      setTasks(work); setBookings(requests); setError('')
    } catch (err) { setError(err.message) }
  }, [])
  useEffect(() => {
    load()
    window.addEventListener('focus', load)
    const timer = setInterval(load, 30000)
    return () => { window.removeEventListener('focus', load); clearInterval(timer) }
  }, [load])

  async function handleMove(task, status) {
    if (task.status === status) return
    // Show the move right away; put it back if the server refuses
    setTasks((list) => list.map((t) => (t.task_id === task.task_id ? { ...t, status } : t)))
    try {
      const saved = await moveTask(task.task_id, status)
      setTasks((list) => list.map((t) => (t.task_id === saved.task_id ? saved : t)))
    } catch (err) {
      setError(err.message)
      setTasks((list) => list.map((t) => (t.task_id === task.task_id ? task : t)))
    }
  }

  function handleSaved(saved) {
    setTasks((previous) => { const list = previous || []; return (list.some((t) => t.task_id === saved.task_id)
      ? list.map((t) => (t.task_id === saved.task_id ? saved : t))
      : [...list, saved]) })
    setEditing(null)
  }

  const q = search.trim().toLowerCase()
  const visible = (tasks || []).filter((t) => (
    (!q || t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q) || (t.employee_name || '').toLowerCase().includes(q))
    && (assignee === 'all' || (assignee === 'none' ? !t.employee_id : String(t.employee_id) === assignee))
    && (priority === 'all' || t.priority === priority)
    && dueBucket(t, due)
  ))

  const select = 'px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700'

  return (
    <ProviderLayout title="Task board" breadcrumb="Employees">
      <div className="space-y-6 max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Team task board</h1>
            <p className="text-xs text-slate-500 mt-1">Coordinate daily work, track priorities and keep your team moving.</p>
          </div>
          <button onClick={() => setEditing({ defaults: {} })} className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
            <Plus className="w-3.5 h-3.5" />
            <span>Create task</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks"
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <select aria-label="Assignee" value={assignee} onChange={(e) => setAssignee(e.target.value)} className={select}>
              <option value="all">All assignees</option>
              <option value="none">Unassigned</option>
              {employees.map((e) => <option key={e.employee_id} value={e.employee_id}>{e.full_name}</option>)}
            </select>
            <select aria-label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)} className={select}>
              <option value="all">All priorities</option>
              {Object.entries(TASK_PRIORITIES).map(([v, p]) => <option key={v} value={v}>{p.label}</option>)}
            </select>
            <select aria-label="Due date" value={due} onChange={(e) => setDue(e.target.value)} className={select}>
              <option value="all">Any due date</option>
              <option value="overdue">Overdue</option>
              <option value="today">Today</option>
              <option value="week">Next 7 days</option>
              <option value="none">No due date</option>
            </select>
          </div>
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-medium text-slate-600">
            {[['board', LayoutGrid, 'Board'], ['list', List, 'List']].map(([v, Icon, label]) => (
              <button key={v} onClick={() => setView(v)} className={`flex items-center space-x-1 px-3 py-1 rounded-md ${view === v ? 'bg-blue-600 text-white font-semibold' : 'hover:text-slate-900'}`}>
                <Icon className="w-3.5 h-3.5" /><span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {error && <p role="alert" className="flex items-center gap-2 bg-rose-50 text-rose-700 rounded-lg p-3 text-xs"><AlertTriangle size={14} /> {error}</p>}
        {!tasks && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading tasks...</p>}

        {tasks && tasks.length === 0 && (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">No tasks yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Create your first task{employees.length === 0 ? <> after you <Link to="/employees/directory" className="text-blue-600">add employees</Link></> : ''}.
            </p>
          </div>
        )}

        {tasks && tasks.length > 0 && view === 'board' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
            {TASK_STATUSES.map((col) => {
              const colTasks = visible.filter((t) => t.status === col.value)
              return (
                <div
                  key={col.value}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(col.value) }}
                  onDragLeave={() => setDragOver(null)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragOver(null)
                    const task = tasks.find((t) => String(t.task_id) === e.dataTransfer.getData('text/plain'))
                    if (task) handleMove(task, col.value)
                  }}
                  className={`rounded-xl p-3 space-y-3 transition-colors ${dragOver === col.value ? 'bg-blue-50 ring-2 ring-blue-200' : 'bg-slate-100/70'}`}
                >
                  <div className="flex items-center justify-between text-xs px-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-800">{col.label}</span>
                      <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-1.5 rounded-full">{colTasks.length}</span>
                    </div>
                    <button aria-label={`Add task to ${col.label}`} onClick={() => setEditing({ defaults: { status: col.value } })} className="text-slate-400 hover:text-slate-600 p-0.5">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-3 min-h-8">
                    {colTasks.map((task) => <TaskCard key={task.task_id} task={task} onOpen={(t) => setEditing({ task: t })} onMove={handleMove} />)}
                  </div>
                  <button onClick={() => setEditing({ defaults: { status: col.value } })} className="w-full py-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium text-left px-1">
                    + Add task
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {tasks && tasks.length > 0 && view === 'list' && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-left text-slate-500 border-b border-slate-100">
                <tr>{['Task', 'Assignee', 'Priority', 'Status', 'Due', 'Progress'].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((t) => (
                  <tr key={t.task_id} onClick={() => setEditing({ task: t })} className="hover:bg-slate-50 cursor-pointer">
                    <td className="px-4 py-3"><p className="font-semibold text-slate-900">{t.title}</p>{t.description && <p className="text-slate-500 truncate max-w-xs">{t.description}</p>}</td>
                    <td className="px-4 py-3 text-slate-700">{t.employee_name || 'Unassigned'}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 text-[10px] font-bold rounded ${TASK_PRIORITIES[t.priority].className}`}>{TASK_PRIORITIES[t.priority].label}</span></td>
                    <td className="px-4 py-3 text-slate-700">{TASK_STATUSES.find((s) => s.value === t.status).label}</td>
                    <td className={`px-4 py-3 ${isOverdue(t) ? 'text-rose-600 font-semibold' : 'text-slate-500'}`}>{formatDue(t.due_at)}</td>
                    <td className="px-4 py-3 text-slate-500">{t.progress}%</td>
                  </tr>
                ))}
                {visible.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-400">No tasks match these filters.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <TaskFormModal
          task={editing.task}
          defaults={editing.defaults}
          employees={employees}
          bookings={bookings.filter((booking) => ['confirmed', 'in_progress'].includes(booking.status)
            && (!(tasks || []).some((task) => task.booking_id === booking.booking_id) || editing.task?.booking_id === booking.booking_id))}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
          onDeleted={(id) => { setTasks((list) => list.filter((t) => t.task_id !== id)); setEditing(null) }}
        />
      )}
    </ProviderLayout>
  )
}
