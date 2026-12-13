import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Calendar, Loader2 } from 'lucide-react'
import TaskFormModal from './TaskFormModal'
import { getTasks } from '../api/tasksApi'
import { useEmployees } from '../hooks/useEmployees'
import { TASK_PRIORITIES, TASK_STATUSES, formatDue, isOverdue } from '../utils/taskFormat'

// Tasks assigned to one employee, shown on their profile
export default function EmployeeTasks({ employeeId }) {
  const { employees } = useEmployees()
  const [tasks, setTasks] = useState(null)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    let cancelled = false
    getTasks().then((all) => { if (!cancelled) setTasks(all.filter((t) => t.employee_id === employeeId)) })
      .catch((err) => { if (!cancelled) setError(err.message) })
    return () => { cancelled = true }
  }, [employeeId])

  const open = (tasks || []).filter((t) => t.status !== 'completed')
  const done = (tasks || []).filter((t) => t.status === 'completed')

  function saved(task) {
    setTasks((list) => {
      const rest = list.filter((t) => t.task_id !== task.task_id)
      return task.employee_id === employeeId ? [...rest, task] : rest
    })
    setEditing(null)
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-bold text-slate-900">Tasks {tasks ? <span className="text-slate-400 font-normal">· {open.length} open · {done.length} completed</span> : null}</h2>
        <button onClick={() => setEditing({ defaults: { employee_id: employeeId } })} className="flex items-center gap-1 text-xs font-semibold text-blue-600"><Plus size={14} /> Assign task</button>
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      {!tasks && !error && <Loader2 size={16} className="animate-spin text-slate-400" />}
      {tasks?.length === 0 && <p className="text-sm text-slate-500">No tasks assigned yet.</p>}
      <div className="divide-y divide-slate-100">
        {[...open, ...done.slice(-5)].map((t) => (
          <button key={t.task_id} onClick={() => setEditing({ task: t })} className="w-full flex items-center gap-3 py-2.5 text-left hover:bg-slate-50 rounded px-1">
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${TASK_PRIORITIES[t.priority].className}`}>{TASK_PRIORITIES[t.priority].label}</span>
            <span className={`flex-1 text-xs ${t.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-800 font-medium'}`}>{t.title}</span>
            <span className="text-[11px] text-slate-500">{TASK_STATUSES.find((s) => s.value === t.status).label}</span>
            <span className={`flex items-center gap-1 text-[11px] w-32 justify-end ${isOverdue(t) ? 'text-rose-600 font-semibold' : 'text-slate-400'}`}><Calendar size={12} /> {formatDue(t.due_at)}</span>
          </button>
        ))}
      </div>
      {tasks?.length > 0 && <Link to="/employees/tasks" className="block text-xs text-blue-600 mt-3">Open task board →</Link>}
      {editing && (
        <TaskFormModal task={editing.task} defaults={editing.defaults} employees={employees}
          onClose={() => setEditing(null)} onSaved={saved}
          onDeleted={(id) => { setTasks((list) => list.filter((t) => t.task_id !== id)); setEditing(null) }} />
      )}
    </div>
  )
}
