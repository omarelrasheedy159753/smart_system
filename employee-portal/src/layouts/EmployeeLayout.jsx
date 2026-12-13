import { useEffect } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { ClipboardList, History, LayoutDashboard, LogOut, MessageSquare, User } from 'lucide-react'
import { useEmployee } from '../session'
import { apiRequest } from '../api/client'
import { useUnreadChats } from '../hooks/useUnreadChats'
import { startPortalReceiptSync } from '../../../shared/messageReceipts'

export default function EmployeeLayout({ children, breadcrumb = 'Employee workspace' }) {
  const employee = useEmployee()
  const unread = useUnreadChats()
  const navigate = useNavigate()
  useEffect(() => startPortalReceiptSync('employee'), [])
  async function logout() { try { await apiRequest('/auth/logout', { method: 'POST' }) } catch { /* Leave the portal if the server is unavailable. */ } finally { navigate('/login', { replace: true }) } }
  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800">
      <aside className="w-56 bg-[#0f1f38] text-slate-300 fixed inset-y-0 flex flex-col">
        <div className="p-6"><Link to="/overview" className="text-xl font-bold text-white">CityConnect</Link><p className="text-[10px] uppercase tracking-wider mt-1">Employee portal</p><p className="text-xs text-blue-300 mt-4">{employee.provider_name}</p></div>
        <nav className="px-3 space-y-1 flex-1">{[['/overview','Overview',LayoutDashboard],['/tasks','My tasks',ClipboardList],['/history','Task history',History],['/messages','Messages',MessageSquare],['/profile','Profile',User]].map(([path,label,Icon]) => <NavLink key={path} to={path} className={({isActive}) => `flex items-center gap-3 px-3 py-3 rounded-lg text-xs ${isActive ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}><Icon size={16}/>{label}{path === '/messages' && unread > 0 && <span aria-label="Unread messages" className="ml-auto bg-white text-blue-700 rounded-full min-w-5 px-1 text-center text-[10px]">{unread}</span>}</NavLink>)}</nav>
        <div className="p-5 border-t border-slate-700"><p className="text-xs font-semibold text-white">{employee.full_name}</p><p className="text-[11px] text-slate-400 mt-1">{employee.job_title}</p><button onClick={logout} className="flex gap-2 items-center text-xs text-slate-400 mt-4"><LogOut size={14}/> Sign out</button></div>
      </aside>
      <div className="ml-56 flex-1 min-w-0"><header className="flex flex-wrap items-center justify-between gap-3 px-8 py-5 bg-white border-b border-slate-200"><p className="text-xs font-semibold text-slate-500">{breadcrumb}</p><Link to="/profile" className="text-xs text-slate-600">{employee.full_name}</Link></header><main className="p-6 lg:p-8 max-w-7xl mx-auto">{children}</main></div>
    </div>
  )
}
