import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bus, Download, Loader2, Plus, RefreshCw, Search, UserCheck, Users } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import EmployeeFormModal from '../components/EmployeeFormModal'
import { useEmployees } from '../hooks/useEmployees'
import { removeEmployee } from '../api/employeesApi'
import { ACCOUNT_STATUSES, DUTY_STATUSES, employeeInitials, employeesCsv } from '../utils/employeeFormat'

export default function EmployeeDirectory() {
  const { employees, counts, loading, error, refresh } = useEmployees()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState('all')
  const [team, setTeam] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)
  const [showForm, setShowForm] = useState(false)
  const [busy, setBusy] = useState(null)
  const [actionError, setActionError] = useState('')
  const roles = [...new Set(employees.map((employee) => employee.job_title))].sort()
  const teams = [...new Set(employees.map((employee) => employee.team).filter(Boolean))].sort()
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return employees.filter((employee) => (role === 'all' || employee.job_title === role)
      && (team === 'all' || employee.team === team)
      && (status === 'all' || (['active', 'inactive'].includes(status) ? employee.account_status === status : employee.duty_status === status))
      && (!query || [employee.full_name, employee.email, employee.phone, employee.job_title, employee.team, employee.assignment]
        .some((value) => value?.toLowerCase().includes(query))))
  }, [employees, search, role, status, team])
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const offset = (currentPage - 1) * pageSize
  const visible = filtered.slice(offset, offset + pageSize)

  function filter(setter, value) { setter(value); setPage(1) }
  async function remove(employee) {
    if (!window.confirm(`Remove ${employee.full_name} from the directory? Existing work records will be kept.`)) return
    setBusy(employee.employee_id)
    setActionError('')
    try { await removeEmployee(employee.employee_id); refresh() }
    catch (err) { setActionError(err.message) }
    finally { setBusy(null) }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([employeesCsv(filtered)], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'employee-directory.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <ProviderLayout title="Directory" breadcrumb="Employees">
      <div className="space-y-6 max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-2xl font-bold text-slate-900 tracking-tight">Employee directory</h1><p className="text-xs text-slate-500 mt-1">Your people, their roles and how to reach them.</p></div>
          <div className="flex flex-wrap gap-2"><button onClick={refresh} className="flex items-center gap-2 p-2 border border-slate-200 rounded-lg bg-white text-xs text-slate-600"><RefreshCw size={14} /> Refresh</button><button onClick={download} disabled={!filtered.length} className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 disabled:opacity-40"><Download size={14} /> Export directory</button><button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"><Plus size={14} /> Add employee</button></div>
        </div>
        <p className="text-xs text-slate-500">Employees sign in with the email and initial password set here. <a target="_blank" rel="noreferrer" href={import.meta.env.VITE_EMPLOYEE_PORTAL_URL || `http://${window.location.hostname}:5177/login`} className="font-semibold text-blue-600">Open employee portal →</a></p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['Total employees', counts?.total, Users, 'People in your directory'],
            ['On duty', counts?.on_duty, UserCheck, 'Active employees marked on duty'],
            ['Drivers', counts?.drivers, Bus, 'Employees with a driver role'],
            ['Active employees', counts?.active, Users, 'Currently active accounts'],
          ].map(([label, count, Icon, caption]) => <div key={label} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs"><div className="flex items-center justify-between text-slate-500 text-xs mb-2"><span>{label}</span><Icon size={16} className="text-blue-500" /></div><p className="text-2xl font-bold text-slate-900">{count ?? '—'}</p><p className="text-[11px] text-slate-400 mt-1">{caption}</p></div>)}
        </div>
        {(error || actionError) && <p role="alert" className="p-3 bg-rose-50 text-rose-700 rounded-lg text-xs">{actionError || error}</p>}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48"><Search size={14} className="absolute left-3 top-3 text-slate-400" /><input aria-label="Search employees" placeholder="Search name, role, team or contact" value={search} onChange={(event) => filter(setSearch, event.target.value)} className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
          <select aria-label="Filter role" value={role} onChange={(event) => filter(setRole, event.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs"><option value="all">All roles</option>{roles.map((value) => <option key={value}>{value}</option>)}</select>
          <select aria-label="Filter status" value={status} onChange={(event) => filter(setStatus, event.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs"><option value="all">All statuses</option>{Object.entries({ ...ACCOUNT_STATUSES, ...DUTY_STATUSES }).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          <select aria-label="Filter team" value={team} onChange={(event) => filter(setTeam, event.target.value)} className="px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs"><option value="all">All teams</option>{teams.map((value) => <option key={value}>{value}</option>)}</select>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between gap-3"><h2 className="text-sm font-bold text-slate-900">All employees</h2><span className="text-xs text-blue-600">{filtered.length} team member{filtered.length === 1 ? '' : 's'}</span></div>
          {loading ? <p className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500"><Loader2 size={15} className="animate-spin" /> Loading employees...</p> : <div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead className="bg-slate-50 text-slate-500"><tr>{['Employee', 'Role / team', 'Assignment', 'Contact', 'Status', 'Actions'].map((label) => <th key={label} className="px-4 py-3 font-semibold">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">
            {visible.map((employee) => <tr key={employee.employee_id} className="hover:bg-slate-50/60"><td className="px-4 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 shrink-0 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">{employeeInitials(employee.full_name)}</div><div><Link to={`/employees/${employee.employee_id}`} className="font-semibold text-slate-900 hover:text-blue-600">{employee.full_name}</Link><p className="text-[11px] text-slate-400 mt-0.5">{employee.email}</p></div></div></td><td className="px-4 py-4 text-slate-800">{employee.job_title}<p className="text-[11px] text-slate-400 mt-0.5">{employee.team || 'No team assigned'}</p></td><td className="px-4 py-4 text-slate-600">{employee.assignment || 'Not assigned'}</td><td className="px-4 py-4 text-slate-500">{employee.phone ? <a href={`tel:${employee.phone}`}>{employee.phone}</a> : 'Not recorded'}</td><td className="px-4 py-4"><span className={`inline-block px-2 py-1 rounded text-[10px] font-semibold ${employee.account_status === 'active' && employee.duty_status === 'on_duty' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{employee.account_status === 'inactive' ? 'Inactive' : DUTY_STATUSES[employee.duty_status] || 'Not recorded'}</span></td><td className="px-4 py-4 whitespace-nowrap"><Link to={`/employees/${employee.employee_id}`} className="text-blue-600 font-semibold mr-3">View details →</Link><button onClick={() => remove(employee)} disabled={busy !== null} className="text-slate-400 hover:text-rose-600 disabled:opacity-50">{busy === employee.employee_id ? 'Removing...' : 'Remove'}</button></td></tr>)}
            {!visible.length && !error && <tr><td colSpan={6} className="p-10 text-center text-slate-500">{employees.length ? 'No employees match your search or filters.' : 'No employees yet. Add your first employee to start building your team.'}</td></tr>}
          </tbody></table></div>}
          <div className="p-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500"><span>{filtered.length ? `Showing ${offset + 1}–${Math.min(offset + pageSize, filtered.length)} of ${filtered.length} records` : '0 records'}</span><div className="flex items-center gap-3"><select aria-label="Employees per page" value={pageSize} onChange={(event) => filter(setPageSize, Number(event.target.value))} className="border border-slate-200 rounded px-2 py-1">{[8, 16, 32].map((value) => <option key={value} value={value}>{value} per page</option>)}</select><button disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="px-2 py-1 border border-slate-200 rounded disabled:opacity-40">Previous</button><span>{currentPage} / {pageCount}</span><button disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} className="px-2 py-1 border border-slate-200 rounded disabled:opacity-40">Next</button></div></div>
        </div>
      </div>
      {showForm && <EmployeeFormModal onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); setPage(1); refresh() }} />}
    </ProviderLayout>
  )
}
