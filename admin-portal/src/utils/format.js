// Shared display helpers for the admin pages (all times in the city's time zone)
export const TZ = 'Africa/Cairo'

export const initials = (name) => (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

const dayKey = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d)

export function dateTime(iso) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso)).replace(',', ' ·')
}

export function shortDate(iso) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso))
}

export function clock(iso) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

// "Today, 08:30" / "Yesterday, 19:40" / "01 Nov, 16:20"
export function relativeDay(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  const today = dayKey(new Date())
  const yesterday = dayKey(new Date(Date.now() - 86400000))
  if (dayKey(d) === today) return `Today, ${clock(iso)}`
  if (dayKey(d) === yesterday) return `Yesterday, ${clock(iso)}`
  return `${new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: 'short' }).format(d)}, ${clock(iso)}`
}

export function csvDownload(filename, rows) {
  const cell = (value) => {
    let c = String(value ?? '')
    if (/^[\s]*[=+@-]|^[\t\r\n]/.test(c)) c = `'${c}`
    return `"${c.replaceAll('"', '""')}"`
  }
  const url = URL.createObjectURL(new Blob(['﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export const BOOKING_STATUS = {
  pending: { label: 'Pending', className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  confirmed: { label: 'Scheduled', className: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
  in_progress: { label: 'In progress', className: 'bg-indigo-50 text-indigo-700', dot: 'bg-indigo-500' },
  completed: { label: 'Completed', className: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  cancelled: { label: 'Cancelled', className: 'bg-slate-100 text-slate-500', dot: 'bg-slate-400' },
}

export const ACCOUNT_STATUS = {
  approved: { label: 'Active', className: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  pending: { label: 'Pending approval', className: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  rejected: { label: 'Rejected', className: 'bg-rose-50 text-rose-700', dot: 'bg-rose-500' },
}

export const citizenCode = (c) => `CZN-${String(c.citizen_id).padStart(6, '0')}`

const AVATAR_COLORS = [
  'bg-emerald-100 text-emerald-700', 'bg-blue-100 text-blue-700', 'bg-amber-100 text-amber-700',
  'bg-indigo-100 text-indigo-700', 'bg-teal-100 text-teal-700', 'bg-violet-100 text-violet-700',
]
export const avatarColor = (id) => AVATAR_COLORS[Number(id) % AVATAR_COLORS.length]

// Simple client-side pagination
export function paginate(list, page, size) {
  const pages = Math.max(1, Math.ceil(list.length / size))
  const current = Math.min(Math.max(1, page), pages)
  return { pages, current, items: list.slice((current - 1) * size, current * size), from: list.length ? (current - 1) * size + 1 : 0, to: Math.min(current * size, list.length) }
}
