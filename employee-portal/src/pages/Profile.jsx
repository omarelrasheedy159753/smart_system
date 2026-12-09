import EmployeeLayout from '../layouts/EmployeeLayout'
import { useEmployee } from '../session'
export default function Profile(){
  const employee=useEmployee()
  return <EmployeeLayout breadcrumb="Workspace / Profile"><h1 className="text-2xl font-bold text-slate-900 mb-5">My profile</h1><dl className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">{[['Full name',employee.full_name],['Provider',employee.provider_name],['Email',employee.email],['Role',employee.job_title],['Team',employee.team||'Not assigned'],['Phone',employee.phone||'Not recorded'],['Current assignment',employee.assignment||'See My tasks for assigned work']].map(([label,value])=><div key={label}><dt className="text-xs text-slate-400 mb-1">{label}</dt><dd className="text-slate-800 break-words">{value}</dd></div>)}</dl><p className="mt-4 text-xs text-slate-500">Contact your provider to update your employee details or password.</p></EmployeeLayout>
}
