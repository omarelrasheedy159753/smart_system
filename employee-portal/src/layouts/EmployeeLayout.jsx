import React from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  ClipboardList, 
  History, 
  User, 
  Search, 
  Bell, 
  ChevronDown,
  LogOut
} from 'lucide-react'

export default function EmployeeLayout({ children, breadcrumb = 'WORKSPACE / OVERVIEW' }) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      {/* Sidebar */}
      <aside className="w-56 bg-[#0f1f38] text-slate-300 flex flex-col fixed inset-y-0 left-0 z-30 select-none">
        {/* Brand */}
        <div className="p-6 pb-5">
          <div className="font-bold text-white tracking-tight text-2xl lowercase">
            taskly<span className="text-blue-500">.</span>
          </div>
          <div className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">
            Employee Workspace
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 py-2 text-xs">
          <NavLink
            to="/overview"
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3 py-2.5 rounded-lg font-medium transition-all ${
                isActive || location.pathname === '/'
                  ? 'bg-blue-600/90 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Overview</span>
          </NavLink>

          <NavLink
            to="/tasks"
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3 py-2.5 rounded-lg font-medium transition-all ${
                isActive || location.pathname.startsWith('/tasks')
                  ? 'bg-blue-600/90 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <ClipboardList className="w-4 h-4" />
            <span>My tasks</span>
          </NavLink>

          <NavLink
            to="/history"
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3 py-2.5 rounded-lg font-medium transition-all ${
                isActive
                  ? 'bg-blue-600/90 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <History className="w-4 h-4" />
            <span>Task history</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center space-x-3 px-3 py-2.5 rounded-lg font-medium transition-all ${
                isActive
                  ? 'bg-blue-600/90 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </NavLink>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-5 border-t border-[#1b2d50]">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Your work, organized
          </div>
          <div className="text-xs text-slate-300 font-medium mt-1 leading-snug">
            A little focus.<br />A lot of progress.
          </div>

          <div className="mt-4 pt-3 border-t border-[#1b2d50]/60 flex items-center justify-between">
            <div>
              <div className="font-semibold text-white text-xs">Jordan Lee</div>
              <div className="text-[11px] text-slate-400">Product designer</div>
            </div>
            <button 
              onClick={() => navigate('/login')}
              title="Log out"
              className="text-slate-400 hover:text-rose-400 transition-colors p-1"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 ml-56 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-14 bg-white border-b border-slate-200/80 px-8 flex items-center justify-between sticky top-0 z-20">
          {/* Breadcrumb */}
          <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            {breadcrumb}
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center space-x-5">
            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search your workspace"
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <button className="text-slate-400 hover:text-slate-600 relative p-1.5 rounded-full hover:bg-slate-100 transition-colors">
              <Bell className="w-4 h-4" />
            </button>

            <div 
              onClick={() => navigate('/profile')}
              className="flex items-center space-x-2 text-xs cursor-pointer hover:opacity-80 transition-opacity"
            >
              <div className="text-right">
                <div className="font-semibold text-slate-900 leading-tight">Jordan Lee</div>
                <div className="text-[10px] text-slate-400">Employee account</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
