import { useEffect, useId, useRef, useState } from 'react'
import { Loader2, X } from 'lucide-react'
import { saveEmployee } from '../api/employeesApi'
import { ACCOUNT_STATUSES, DUTY_STATUSES } from '../utils/employeeFormat'

export default function EmployeeFormModal({ employee, onClose, onSaved }) {
  const id = useId()
  const dialog = useRef(null)
  const [form, setForm] = useState(() => ({
    full_name: employee?.full_name || '', email: employee?.email || '', job_title: employee?.job_title || '',
    phone: employee?.phone || '', team: employee?.team || '', assignment: employee?.assignment || '',
    account_status: employee?.account_status || 'active', duty_status: employee?.duty_status || 'off_duty',
    joined_at: employee?.joined_at?.slice(0, 10) || '', work_history: employee?.work_history || '', password: '',
  }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const input = 'w-full mt-1 px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'

  useEffect(() => {
    const previous = document.activeElement
    const element = dialog.current
    element.showModal()
    return () => { element.close(); previous?.focus() }
  }, [])

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value, ...(field === 'account_status' && value === 'inactive' ? { duty_status: 'off_duty' } : {}) }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try { onSaved(await saveEmployee(form, employee?.employee_id)) }
    catch (err) { setError(err.message); setSaving(false) }
  }

  const fields = [
    ['full_name', 'Full name', 'text', 150, true], ['email', 'Work email', 'email', 255, true],
    ['job_title', 'Role', 'text', 120, true], ['phone', 'Phone', 'tel', 30, false],
    ['team', 'Team', 'text', 100, false], ['assignment', 'Current assignment', 'text', 200, false],
  ]
  return (
    <dialog ref={dialog} aria-labelledby={`${id}-title`} onCancel={(event) => { event.preventDefault(); if (!saving) onClose() }}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-0 border border-slate-200 shadow-2xl backdrop:bg-slate-900/50">
      <form onSubmit={submit} className="p-6 space-y-5">
        <div className="flex items-start justify-between gap-3"><div><h2 id={`${id}-title`} className="text-lg font-bold text-slate-900">{employee ? 'Edit employee' : 'Add employee'}</h2><p className="text-xs text-slate-500 mt-1">Save contact, role and availability details for your team.</p></div><button type="button" disabled={saving} onClick={onClose} aria-label="Close employee form" className="text-slate-400 hover:text-slate-800"><X size={20} /></button></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map(([field, label, type, max, required]) => <label key={field} className="block text-xs font-semibold text-slate-700">{label}{required ? ' *' : ''}<input type={type} value={form[field]} onChange={(event) => setField(field, event.target.value)} maxLength={max} minLength={required ? 2 : undefined} required={required} autoComplete={field === 'email' ? 'off' : undefined} className={input} /></label>)}
          <label className="block text-xs font-semibold text-slate-700">Account status<select value={form.account_status} onChange={(event) => setField('account_status', event.target.value)} className={`${input} bg-white`}>{Object.entries(ACCOUNT_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="block text-xs font-semibold text-slate-700">Duty status<select value={form.duty_status} disabled={form.account_status === 'inactive'} onChange={(event) => setField('duty_status', event.target.value)} className={`${input} bg-white disabled:bg-slate-50`}>{Object.entries(DUTY_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="block text-xs font-semibold text-slate-700">Joined date (optional)<input type="date" value={form.joined_at} onChange={(event) => setField('joined_at', event.target.value)} className={input} /></label>
          <label className="block text-xs font-semibold text-slate-700">{employee ? 'New password (optional)' : 'Initial password *'}<input type="password" required={!employee} minLength={8} maxLength={72} autoComplete="new-password" value={form.password} onChange={(event) => setField('password', event.target.value)} className={input} /><span className="block mt-1 text-[11px] font-normal text-slate-400">{employee ? 'Leave blank to keep the current password.' : 'At least 8 characters.'}</span></label>
        </div>
        <label className="block text-xs font-semibold text-slate-700">Work history / notes (optional)<textarea rows={3} value={form.work_history} onChange={(event) => setField('work_history', event.target.value)} maxLength={8000} className={input} /></label>
        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}
        <div className="flex items-center justify-end gap-3 pt-2"><button type="button" disabled={saving} onClick={onClose} className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600">Cancel</button><button disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold">{saving && <Loader2 size={14} className="animate-spin" />}{saving ? 'Saving...' : employee ? 'Save changes' : 'Add employee'}</button></div>
      </form>
    </dialog>
  )
}
