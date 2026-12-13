import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Edit3, Loader2, RefreshCw } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import EmployeeFormModal from '../components/EmployeeFormModal'
import EmployeeTasks from '../components/EmployeeTasks'
import { getEmployee } from '../api/employeesApi'
import { ACCOUNT_STATUSES, DUTY_STATUSES, employeeInitials, formatEmployeeDate } from '../utils/employeeFormat'

export default function EmployeeDetail() {
  const { id } = useParams()
  const [loaded, setLoaded] = useState(null)
  const [version, setVersion] = useState(0)
  const [editing, setEditing] = useState(false)
  const requestKey = `${id}:${version}`
  const employee = loaded?.key === requestKey ? loaded.employee : null
  const error = loaded?.key === requestKey ? loaded.error : ''
  useEffect(() => {
    let cancelled = false
    getEmployee(id).then((result) => { if (!cancelled) setLoaded({ key: requestKey, employee: result }) })
      .catch((err) => { if (!cancelled) setLoaded({ key: requestKey, error: err.message }) })
    return () => { cancelled = true }
  }, [id, requestKey])

  return (
    <ProviderLayout title={employee?.full_name || 'Employee details'} breadcrumb="Employees">
      <div className="space-y-5 max-w-5xl">
        <div className="flex justify-between gap-3"><Link to="/employees/directory" className="flex items-center gap-1 text-xs text-blue-600"><ArrowLeft size={14} /> Employee directory</Link><button onClick={() => setVersion((value) => value + 1)} className="flex items-center gap-1 text-xs text-slate-500"><RefreshCw size={13} /> Refresh</button></div>
        {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-4 text-sm">{error}</p>}
        {!employee && !error && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading employee...</p>}
        {employee && <>
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900">{employee.full_name}</h1><p className="text-xs text-slate-500 mt-1">EMP-{employee.employee_id} · {employee.job_title}</p></div><button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold"><Edit3 size={14} /> Edit employee</button></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5 self-start"><div className="flex flex-col items-center text-center pb-4 border-b border-slate-100"><div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold mb-3">{employeeInitials(employee.full_name)}</div><h2 className="font-bold text-slate-900">{employee.full_name}</h2><p className="text-xs text-slate-500 mt-1">{employee.job_title}{employee.team ? ` · ${employee.team}` : ''}</p><span className="text-[11px] text-blue-700 bg-blue-50 rounded-full px-3 py-1 mt-3">{ACCOUNT_STATUSES[employee.account_status] || 'Status not recorded'} · {DUTY_STATUSES[employee.duty_status] || 'Duty not recorded'}</span></div><dl className="space-y-4 text-xs"><div><dt className="text-slate-400 mb-1">Email</dt><dd className="font-medium text-slate-800 break-words"><a href={`mailto:${employee.email}`}>{employee.email}</a></dd></div><div><dt className="text-slate-400 mb-1">Phone</dt><dd className="font-medium text-slate-800">{employee.phone ? <a href={`tel:${employee.phone}`}>{employee.phone}</a> : 'Not recorded'}</dd></div><div><dt className="text-slate-400 mb-1">Joined</dt><dd className="font-medium text-slate-800">{formatEmployeeDate(employee.joined_at)}</dd></div></dl></div>
            <div className="lg:col-span-2 space-y-5"><div className="bg-white border border-slate-200 rounded-xl p-5"><h2 className="text-sm font-bold text-slate-900 mb-4">Employee overview</h2><dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">{[
              ['Role', employee.job_title], ['Team', employee.team || 'Not assigned'], ['Current assignment', employee.assignment || 'Not assigned'],
              ['Account status', ACCOUNT_STATUSES[employee.account_status] || 'Not recorded'], ['Duty status', DUTY_STATUSES[employee.duty_status] || 'Not recorded'],
              ['Performance score', employee.performance_score ?? 'Not recorded'],
            ].map(([label, value]) => <div key={label}><dt className="text-slate-400 mb-1">{label}</dt><dd className="text-slate-800 font-medium whitespace-pre-wrap">{value}</dd></div>)}</dl></div><div className="bg-white border border-slate-200 rounded-xl p-5"><h2 className="text-sm font-bold text-slate-900 mb-3">Work history / notes</h2><p className="text-sm text-slate-600 whitespace-pre-wrap">{employee.work_history || 'No work history recorded yet.'}</p></div><EmployeeTasks employeeId={employee.employee_id} /></div>
          </div>
        </>}
      </div>
      {editing && employee && <EmployeeFormModal employee={employee} onClose={() => setEditing(false)} onSaved={(updated) => { setLoaded({ key: requestKey, employee: updated }); setEditing(false) }} />}
    </ProviderLayout>
  )
}
