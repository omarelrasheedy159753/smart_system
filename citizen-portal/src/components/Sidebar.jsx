import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logoutCitizen } from '../api/authApi';
import {
  LayoutDashboard, Bus, Route, AlertTriangle, Briefcase, CalendarCheck,
  MessageSquare, Bell, Settings, LogOut, ChevronLeft, ChevronRight, User
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Live Tracking', to: '/live-tracking', icon: Bus },
  { label: 'Routes & Stops', to: '/routes', icon: Route },
  { label: 'Report Issue', to: '/report-issue', icon: AlertTriangle },
  { label: 'Services', to: '/browse-services', icon: Briefcase },
  { label: 'My Bookings', to: '/bookings', icon: CalendarCheck },
  { label: 'Complaints & Messages', to: '/complaints', icon: MessageSquare },
  { label: 'Notifications', to: '/notifications', icon: Bell },
];

export default function Sidebar({ citizen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const displayName = citizen?.full_name || 'User';
  const initials = displayName
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  async function handleLogout() {
    try { await logoutCitizen(); } catch { /* proceed */ }
    navigate('/login', { replace: true });
  }

  function isActive(path) {
    if (path === '/browse-services') {
      return location.pathname.startsWith('/browse-services') || location.pathname.startsWith('/service/');
    }
    return location.pathname === path;
  }

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-white border-r border-gray-200 flex flex-col justify-between z-50 transition-all duration-300 ${
        collapsed ? 'w-[68px]' : 'w-[240px]'
      }`}
    >
      {/* Top section */}
      <div>
        {/* Logo + collapse */}
        <div className="flex items-center justify-between h-14 px-4 border-b border-gray-100">
          <Link to="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-400 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">CC</span>
            </div>
            {!collapsed && (
              <span className="text-sm font-bold text-gray-900 whitespace-nowrap">CityConnect</span>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-6 h-6 flex items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 flex-shrink-0"
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        {/* Nav links */}
        <nav className="mt-3 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={`group flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom section — profile + logout */}
      <div className="px-3 pb-4 space-y-1">
        <Link
          to="/profile"
          title={collapsed ? 'Profile Settings' : undefined}
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
            location.pathname === '/profile'
              ? 'bg-blue-50 text-blue-600'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <Settings size={18} className="flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>

        <div className="border-t border-gray-100 pt-3 mt-2">
          <div className={`flex items-center gap-3 px-3 py-2 ${collapsed ? 'justify-center' : ''}`}>
            <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
              {initials}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-900 truncate">{displayName}</p>
                <p className="text-[11px] text-gray-400 truncate">{citizen?.email || 'Citizen'}</p>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            title={collapsed ? 'Log out' : undefined}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-red-500 hover:bg-red-50 w-full text-left transition-colors"
          >
            <LogOut size={18} className="flex-shrink-0" />
            {!collapsed && <span>Log out</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}
