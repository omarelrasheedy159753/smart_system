export const TASK_STATUSES = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'in_review', label: 'In review' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export const TASK_PRIORITIES = {
  high: { label: 'High', className: 'bg-rose-50 text-rose-600' },
  medium: { label: 'Medium', className: 'bg-amber-50 text-amber-600' },
  low: { label: 'Low', className: 'bg-slate-100 text-slate-600' },
}

const TZ = 'Africa/Cairo'
const dayKey = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d)

// "Today · 10:00", "Tomorrow · 09:00", "3 Nov · 12:00"
export function formatDue(value) {
  if (!value) return 'No due date'
  const date = new Date(value)
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(date)
  const today = dayKey(new Date())
  const tomorrow = dayKey(new Date(Date.now() + 86400000))
  const key = dayKey(date)
  const day = key === today ? 'Today' : key === tomorrow ? 'Tomorrow'
    : new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short' }).format(date)
  return `${day} · ${time}`
}

export const isOverdue = (task) => !['completed', 'cancelled'].includes(task.status) && task.due_at && new Date(task.due_at) < new Date()

// ISO string -> value for <input type="datetime-local"> in the browser's time
export function toLocalInput(value) {
  if (!value) return ''
  const d = new Date(value)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function dueBucket(task, filter) {
  if (filter === 'all') return true
  if (!task.due_at) return filter === 'none'
  const key = dayKey(new Date(task.due_at))
  const today = dayKey(new Date())
  if (filter === 'overdue') return isOverdue(task)
  if (filter === 'today') return key === today
  if (filter === 'week') {
    const ms = new Date(task.due_at).getTime() - Date.now()
    return ms >= -86400000 && ms <= 7 * 86400000
  }
  return true
}

function csvCell(value) {
  let cell = String(value ?? '')
  if (/^[\s]*[=+@-]|^[\t\r\n]/.test(cell)) cell = `'${cell}`
  return `"${cell.replaceAll('"', '""')}"`
}

export function toCsv(rows) {
  return '﻿' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
}

export function downloadCsv(filename, rows) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
