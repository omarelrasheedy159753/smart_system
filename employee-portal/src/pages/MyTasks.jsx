import { useState } from 'react'
import EmployeeLayout from '../layouts/EmployeeLayout'
import TaskList from '../components/TaskList'
import { useTasks } from '../hooks/useTasks'
import { STATUSES } from '../utils/taskFormat'
export default function MyTasks() {
  const {tasks,loading,error,refresh}=useTasks()
  const [search,setSearch]=useState('')
  const [status,setStatus]=useState('active')
  const filtered=tasks.filter((task)=>(status==='all'||(status==='active'?!['completed','cancelled'].includes(task.status):task.status===status))&&[task.title,task.description,`TSK-${task.task_id}`,`BK-${task.booking_id}`].some((v)=>v?.toLowerCase().includes(search.trim().toLowerCase())))
  return <EmployeeLayout breadcrumb="Workspace / My tasks"><div className="space-y-5"><div className="flex justify-between items-center gap-3"><div><h1 className="text-2xl font-bold text-slate-900">My tasks</h1><p className="text-xs text-slate-500 mt-1">Work assigned to you by your provider.</p></div><button onClick={refresh} className="px-3 py-2 border border-slate-200 rounded-lg bg-white text-xs">Refresh</button></div><div className="flex flex-wrap gap-3"><input aria-label="Search my tasks" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search tasks or booking ID" className="flex-1 min-w-48 border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"/><select aria-label="Task status" value={status} onChange={(e)=>setStatus(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-xs bg-white"><option value="active">Active tasks</option><option value="all">All tasks</option>{Object.entries(STATUSES).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></div>{error&&<p role="alert" className="text-rose-700 text-sm">{error}</p>}{loading?<p className="text-sm text-slate-500">Loading tasks...</p>:<TaskList tasks={filtered} empty={tasks.length?'No tasks match these filters.':undefined}/>}</div></EmployeeLayout>
}
