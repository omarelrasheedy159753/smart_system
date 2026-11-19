import React from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { 
  Building2, 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Calendar, 
  MapPin, 
  Bus, 
  LifeBuoy, 
  User, 
  Search, 
  Bell, 
  LogOut, 
  ChevronDown 
} from 'lucide-react'

export default function AdminLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="flex min-h-screen bg-[#f3f5f8] text-slate-800 font-sans">
      {/* Sidebar */}
      <aside className="w-56 bg-[#13223f] text-slate-300 flex flex-col fixed inset-y-0 left-0 z-30 select-none">
        {/* Brand */}
        <div className="p-4 flex items-center space-x-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-white tracking-tight text-base leading-tight">CityConnect</div>
            <div className="text-[9px] text-slate-400 font-semibold tracking-wider">ADMIN PORTAL</div>
          </div>
        </div>

        {/* Section Label */}
        <div className="px-4 pt-2 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Workspace
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-2.5 space-y-1 py-1 text-xs">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                isActive ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Dashboard</span>
          </NavLink>

          {/* Citizens with sub-item */}
          <div className="space-y-0.5">
            <NavLink
              to="/citizens"
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2 rounded-lg font-medium transition-all ${
                  isActive || location.pathname === '/citizens'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
                }`
              }
            >
              <div className="flex items-center space-x-2.5">
                <Users className="w-4 h-4" />
                <span>Citizens</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </NavLink>
            <div className="pl-6 space-y-0.5 pt-0.5">
              <NavLink
                to="/citizens/approvals"
                className={({ isActive }) =>
                  `block px-2.5 py-1.5 rounded-md text-[11px] transition-colors ${
                    isActive ? 'text-blue-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`
                }
              >
                Citizen approvals
              </NavLink>
            </div>
          </div>

          <NavLink
            to="/providers"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                isActive || location.pathname.startsWith('/providers')
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <Briefcase className="w-4 h-4" />
            <span>Providers</span>
          </NavLink>

          <NavLink
            to="/requests"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                isActive ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <Calendar className="w-4 h-4" />
            <span>Requests</span>
          </NavLink>

          <NavLink
            to="/city-issues"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                isActive || location.pathname.startsWith('/city-issues')
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <MapPin className="w-4 h-4" />
            <span>City Issues</span>
          </NavLink>

          <NavLink
            to="/transportation"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                isActive ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <Bus className="w-4 h-4" />
            <span>Transportation</span>
          </NavLink>

          <NavLink
            to="/support"
            className={({ isActive }) =>
              `flex items-center justify-between px-3 py-2 rounded-lg font-medium transition-all ${
                isActive || location.pathname.startsWith('/support')
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <div className="flex items-center space-x-2.5">
              <LifeBuoy className="w-4 h-4" />
              <span>Support</span>
            </div>
            <span className="bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
              8
            </span>
          </NavLink>

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center space-x-2.5 px-3 py-2 rounded-lg font-medium transition-all ${
                isActive ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-[#1a2c4e] hover:text-white'
              }`
            }
          >
            <User className="w-4 h-4" />
            <span>Profile</span>
          </NavLink>
        </div>

        {/* Bottom City Status Widget */}
        <div className="mx-3.5 mb-3 p-3 bg-[#1e2f50] rounded-xl border border-blue-900/40">
          <div className="flex items-center space-x-1.5 text-white text-xs font-semibold">
            <MapPin className="w-3.5 h-3.5 text-blue-400" />
            <span>Brookfield City</span>
          </div>
          <div className="flex items-center space-x-1 mt-1 text-emerald-400 text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>All systems operational</span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#1b2d50] text-[10px] text-slate-400 text-center">
          © 2026 CityConnect
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 ml-56 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-14 bg-white border-b border-slate-200/80 px-7 flex items-center justify-between sticky top-0 z-20">
          {/* Search Box */}
          <div className="relative w-80">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search across CityConnect..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center space-x-5">
            <span className="text-xs text-slate-500 font-medium">Monday, 02 Nov 2026</span>

            <button className="text-slate-400 hover:text-slate-600 relative p-1.5 rounded-full hover:bg-slate-100 transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-white"></span>
            </button>

            <div className="flex items-center space-x-2.5 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-xs">
                AM
              </div>
              <div className="text-left text-xs leading-tight hidden sm:block">
                <p className="font-semibold text-slate-800">Alex Morgan</p>
                <p className="text-[11px] text-slate-500">City administrator</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/login')}
              className="flex items-center space-x-1 text-xs text-slate-500 hover:text-rose-600 font-medium pl-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-7 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

