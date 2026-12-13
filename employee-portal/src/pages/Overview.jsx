import { Link } from 'react-router-dom'
import EmployeeLayout from '../layouts/EmployeeLayout'
import TaskList from '../components/TaskList'
import { useEmployee } from '../session'
import { useTasks } from '../hooks/useTasks'
export default function Overview(){
  const employee=useEmployee()
  const {tasks,loading,error,refresh}=useTasks()
  const active=tasks.filter((task)=>!['completed','cancelled'].includes(task.status))
  return <EmployeeLayout breadcrumb="Workspace / Overview"><div className="space-y-6"><div className="flex justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900">Welcome, {employee.full_name}</h1><p className="text-sm text-slate-500 mt-2">{employee.provider_name} · {employee.job_title}</p></div><button onClick={refresh} className="text-xs text-blue-600">Refresh</button></div>{error&&<p role="alert" className="text-rose-700 text-sm">{error}</p>}<div className="grid grid-cols-1 sm:grid-cols-3 gap-4">{[['Assigned to you',tasks.filter((t)=>t.status==='todo').length],['In progress',tasks.filter((t)=>['in_progress','in_review'].includes(t.status)).length],['Completed',tasks.filter((t)=>t.status==='completed').length]].map(([label,count])=><div key={label} className="p-5 bg-white border border-slate-200 rounded-xl"><p className="text-xs text-slate-500">{label}</p><p className="text-3xl font-bold text-slate-900 mt-2">{loading?'—':count}</p></div>)}</div><div className="flex justify-between items-center"><h2 className="text-sm font-bold text-slate-900">You have {active.length} active task{active.length===1?'':'s'}</h2><Link to="/tasks" className="text-xs text-blue-600">View all tasks →</Link></div>{loading?<p className="text-sm text-slate-500">Loading your work...</p>:<TaskList tasks={active.slice(0,5)}/>}</div></EmployeeLayout>
}
