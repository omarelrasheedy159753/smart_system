import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2, RefreshCw } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import { getBooking, setBookingStatus } from '../api/bookingsApi'
import { BOOKING_STATUSES, formatAppointment } from '../utils/bookingFormat'
import { getTasks } from '../api/tasksApi'
import { useEmployees } from '../hooks/useEmployees'
import TaskFormModal from '../components/TaskFormModal'

const ACTIONS = {
  pending: [['confirmed', 'Accept request'], ['rejected', 'Decline request']],
  confirmed: [['in_progress', 'Start service'], ['cancelled', 'Cancel appointment']],
  in_progress: [['completed', 'Mark completed']],
}

export default function RequestDetail() {
  const { id } = useParams()
  const [loaded, setLoaded] = useState(null)
  const [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(0)
  const [assigning, setAssigning] = useState(false)
  const { employees } = useEmployees()
  const requestKey = `${id}:${version}`
  const booking = loaded?.key === requestKey ? loaded.booking : null
  const task = loaded?.key === requestKey ? loaded.task : null
  const error = loaded?.key === requestKey ? loaded.error || '' : ''
  useEffect(() => {
    let cancelled = false
    Promise.all([getBooking(id), getTasks()]).then(([result, tasks]) => { if (!cancelled) setLoaded({ key: requestKey, booking: result, task: tasks.find((item) => item.booking_id === result.booking_id) }) })
      .catch((err) => { if (!cancelled) setLoaded({ key: requestKey, error: err.message }) })
    return () => { cancelled = true }
  }, [id, requestKey])

  async function update(status) {
    setBusy(true)
    try {
      const updated = await setBookingStatus(id, status)
      const tasks = await getTasks()
      setLoaded({ key: requestKey, booking: updated, task: tasks.find((item) => item.booking_id === updated.booking_id) })
    }
    catch (err) { setLoaded({ key: requestKey, booking, task, error: err.message }) }
    finally { setBusy(false) }
  }

  return (
    <ProviderLayout title={`Request BK-${id}`} breadcrumb="Services">
      <div className="space-y-5 max-w-5xl">
        <div className="flex justify-between gap-3"><Link to="/services/requests" className="inline-flex items-center gap-1 text-xs text-blue-600"><ArrowLeft size={14} /> Incoming requests</Link><button disabled={busy} onClick={() => setVersion((value) => value + 1)} className="inline-flex items-center gap-1 text-xs text-slate-600"><RefreshCw size={13} /> Refresh</button></div>
        {error && <p role="alert" className="p-3 bg-rose-50 text-rose-700 rounded-lg text-sm">{error}</p>}
        {!booking && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading request...</p>}
        {booking && <>
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900">Request BK-{booking.booking_id}</h1><p className="text-xs text-slate-500 mt-1">Received {formatAppointment(booking.created_at)} (Cairo)</p></div><span className="text-xs bg-blue-50 text-blue-700 rounded-full px-3 py-1">{BOOKING_STATUSES[booking.status] || booking.status}</span></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
              <div><h2 className="font-bold text-slate-900">{booking.service_name}</h2><p className="text-xs text-slate-500 mt-1">{booking.category}</p></div>
              <dl className="space-y-4 text-sm">{[
                ['Citizen', booking.citizen_name], ['Email', booking.citizen_email],
                ['Preferred start (Cairo)', formatAppointment(booking.start_time)],
                ['Service address', booking.location],
              ].map(([label, value]) => <div key={label}><dt className="text-xs font-semibold text-slate-500 mb-1">{label}</dt><dd className="text-slate-900 break-words">{value}</dd></div>)}</dl>
              <div><h3 className="text-xs font-semibold text-slate-500 mb-1">Citizen notes</h3><p className="text-sm text-slate-800 whitespace-pre-wrap">{booking.notes || 'No additional notes.'}</p></div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 self-start">
              <h2 className="text-sm font-bold text-slate-900">Manage this request</h2>
              <div className="rounded-lg bg-slate-50 p-3 text-xs space-y-2">
                <p className="font-semibold text-slate-700">Employee assignment</p>
                <p className="text-slate-500">{task ? `${task.employee_name || 'Unassigned'} · Task TSK-${task.task_id}` : 'No employee assigned yet.'}</p>
                {['confirmed', 'in_progress'].includes(booking.status) && <button type="button" onClick={() => setAssigning(true)} className="font-semibold text-blue-600">{task ? 'Manage assigned task' : 'Assign to an employee'}</button>}
                {!employees.length && ['confirmed', 'in_progress'].includes(booking.status) && <Link to="/employees/directory" className="block text-blue-600">Add an employee first</Link>}
              </div>
              <p className="text-xs text-slate-600">Starting rate at request: <strong>${booking.price.toFixed(2)}/{booking.price_unit}</strong></p>
              {booking.status === 'pending' && <p className="text-xs text-slate-500">Accepting confirms the citizen's preferred appointment. Agree the final scope and cost before starting work.</p>}
              {(ACTIONS[booking.status] || []).map(([status, label]) => <button key={status} disabled={busy} onClick={() => update(status)} className={`w-full px-4 py-2.5 rounded-lg text-xs font-semibold disabled:opacity-50 ${['rejected', 'cancelled'].includes(status) ? 'border border-rose-200 text-rose-700 hover:bg-rose-50' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>{busy ? 'Saving...' : label}</button>)}
              {!ACTIONS[booking.status] && <p className="text-xs text-slate-500">This request is {BOOKING_STATUSES[booking.status]?.toLowerCase() || booking.status}.</p>}
              <Link to="/services/calendar" className="inline-block text-xs text-blue-600">View appointment calendar</Link>
            </div>
          </div>
        </>}
      </div>
      {assigning && booking && <TaskFormModal task={task} defaults={{ booking_id: booking.booking_id,
        title: `${booking.service_name} · BK-${booking.booking_id}`,
        description: `${booking.citizen_name}\n${booking.location}\n${booking.notes || ''}`,
        due_at: booking.start_time, status: booking.status === 'in_progress' ? 'in_progress' : 'todo' }}
        employees={employees} bookings={[booking]} onClose={() => setAssigning(false)}
        onSaved={() => { setAssigning(false); setVersion((value) => value + 1) }} />}
    </ProviderLayout>
  )
}
