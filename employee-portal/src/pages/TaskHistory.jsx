import EmployeeLayout from '../layouts/EmployeeLayout'
import TaskList from '../components/TaskList'
import { useTasks } from '../hooks/useTasks'
export default function TaskHistory(){
  const {tasks,loading,error,refresh}=useTasks()
  return <EmployeeLayout breadcrumb="Workspace / Task history"><div className="space-y-5"><div className="flex justify-between items-center"><h1 className="text-2xl font-bold text-slate-900">Task history</h1><button onClick={refresh} className="text-xs text-blue-600">Refresh</button></div>{error&&<p role="alert" className="text-rose-700 text-sm">{error}</p>}{loading?<p className="text-sm text-slate-500">Loading history...</p>:<TaskList tasks={tasks.filter((t)=>['completed','cancelled'].includes(t.status))} empty="No completed or cancelled tasks yet."/>}</div></EmployeeLayout>
}
