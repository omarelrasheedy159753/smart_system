import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Building2,
  LayoutDashboard,
  Briefcase,
  Bus,
  Users,
  MessageSquare,
  Settings,
  CheckCircle2,
  ChevronDown,
  LogOut,
  AlertTriangle
} from 'lucide-react'
import { useSession } from '../session'
import { logoutProvider } from '../api/authApi'
import ProviderNotifications from '../components/ProviderNotifications'

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'P'
}

export default function ProviderLayout({ title, breadcrumb = 'Services', children }) {
  const navigate = useNavigate()
  const provider = useSession()
  const providerName = provider?.organization_name || 'Service provider'

  const handleLogout = async () => {
    try {
      await logoutProvider()
    } catch {
      // Still leave the portal; the cookie expires on its own
    }
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-[#f3f5f8] text-slate-800 font-sans">
      {/* Sidebar */}
      <aside className="w-56 bg-[#13223f] text-slate-300 flex flex-col fixed inset-y-0 left-0 z-30 select-none">
        {/* Brand */}
        <div className="p-4 flex items-center space-x-2.5">
          <div className="w-7 h-7 bg-blue-600 rounded-md flex items-center justify-center text-white">
            <Building2 className="w-4 h-4" />
          </div>
          <span className="font-semibold text-white tracking-tight text-lg">CityConnect</span>
        </div>

        {/* Company Card */}
        <div className="mx-3.5 mb-3 p-3 bg-[#1e2f50] rounded-xl border border-blue-900/40">
          <h3 className="text-white text-xs font-semibold leading-tight">{providerName}</h3>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-medium mt-0.5">Service Provider</p>
          <div className="flex items-center space-x-1 mt-1 text-emerald-400 text-[11px] font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Signed in</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 overflow-y-auto px-2.5 space-y-4 py-1 text-xs">
          {/* Dashboard */}
          <div>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${isActive ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
                }`
              }
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </NavLink>
          </div>

          {/* Services Group */}
          <div className="space-y-1">
            <div className="flex items-center space-x-2.5 px-3 py-1.5 text-slate-300 font-medium">
              <Briefcase className="w-4 h-4 text-slate-400" />
              <span>Services</span>
            </div>
            <div className="pl-6 space-y-0.5">
              <NavLink
                to="/services/requests"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Incoming requests
              </NavLink>
              <NavLink
                to="/services/calendar"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Calendar
              </NavLink>
              <NavLink
                to="/services/offered"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Offered services
              </NavLink>
            </div>
          </div>

          {/* Citizen issues */}
          <div>
            <NavLink
              to="/issues"
              className={({ isActive }) =>
                `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${isActive ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
                }`
              }
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Citizen issues</span>
            </NavLink>
          </div>

          {/* Transportation Group */}
          <div className="space-y-1">
            <div className="flex items-center space-x-2.5 px-3 py-1.5 text-slate-300 font-medium">
              <Bus className="w-4 h-4 text-slate-400" />
              <span>Transportation</span>
            </div>
            <div className="pl-6 space-y-0.5">
              <NavLink
                to="/transportation/buses"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Manage buses
              </NavLink>
              <NavLink
                to="/transportation/routes"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Routes
              </NavLink>
            </div>
          </div>

          {/* Employees Group */}
          <div className="space-y-1">
            <div className="flex items-center space-x-2.5 px-3 py-1.5 text-slate-300 font-medium">
              <Users className="w-4 h-4 text-slate-400" />
              <span>Employees</span>
            </div>
            <div className="pl-6 space-y-0.5">
              <NavLink
                to="/employees/directory"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Directory
              </NavLink>
              <NavLink
                to="/employees/tasks"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Task board
              </NavLink>
              <NavLink
                to="/employees/performance"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${
                    isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Performance
              </NavLink>
              <NavLink
                to="/employees/communication"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${
                    isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Team communication
              </NavLink>
              <NavLink
                to="/employees/complaints"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${
                    isActive ? 'bg-blue-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200 hover:bg-[#1a2c4e]'
                  }`
                }
              >
                Complaints
              </NavLink>
            </div>
          </div>

          {/* Messages */}
          <div>
            <NavLink
              to="/messages"
              className={({ isActive }) =>
                `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${isActive ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
                }`
              }
            >
              <MessageSquare className="w-4 h-4" />
              <span>Messages</span>
            </NavLink>
          </div>

          {/* Settings */}
          <div className="space-y-1">
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${isActive ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
                }`
              }
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </NavLink>
            <div className="pl-6 space-y-0.5">
              <NavLink
                to="/settings"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${isActive ? 'text-blue-400 font-medium' : 'text-slate-400 hover:text-slate-200'
                  }`
                }
              >
                Provider profile
              </NavLink>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#1b2d50] text-[10px] text-slate-400 flex items-center justify-between">
          <span>© 2026 CityConnect</span>
          <button
            onClick={handleLogout}
            className="hover:text-rose-400 transition-colors p-1"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 ml-56 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-14 bg-white border-b border-slate-200/80 px-7 flex items-center justify-between sticky top-0 z-20">
          {/* Breadcrumb */}
          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400">Service provider portal</span>
            {breadcrumb && (
              <>
                <span className="text-slate-300">›</span>
                <span className="text-slate-600 font-medium">{breadcrumb}</span>
              </>
            )}
            {title && title !== breadcrumb && (
              <>
                <span className="text-slate-300">›</span>
                <span className="text-slate-900 font-semibold">{title}</span>
              </>
            )}
          </div>

          {/* Right Header Status & Profile */}
          <div className="flex items-center space-x-5">
            <div className="flex items-center space-x-1.5 text-xs text-emerald-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>All systems online</span>
            </div>

            <ProviderNotifications />

            <div className="flex items-center space-x-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-xs">
                {initials(providerName)}
              </div>
              <div className="text-left text-xs leading-tight hidden sm:block">
                <p className="font-semibold text-slate-800">{providerName}</p>
                <p className="text-[11px] text-slate-500">{provider?.email}</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-7 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

