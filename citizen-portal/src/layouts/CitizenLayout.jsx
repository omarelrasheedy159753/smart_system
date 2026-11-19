import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutGrid, MapPin, Route, Compass, Search, AlertCircle, FileText,
  Store, Calendar, MessageCircle, Settings, Bell, ChevronDown,
  LogOut, Building2, Shield
} from 'lucide-react';
import { getCurrentCitizen, logoutCitizen } from '../api/authApi';

const navItems = [
  {
    section: null,
    items: [{ label: 'Dashboard', icon: LayoutGrid, to: '/dashboard' }],
  },
  {
    section: 'TRANSPORTATION',
    items: [
      { label: 'Live Tracking', icon: MapPin, to: '/live-tracking' },
      { label: 'Routes & Stops', icon: Route, to: '/routes' },
    ],
  },
  {
    section: 'CITY ISSUES',
    items: [
      { label: 'Report Issue', icon: AlertCircle, to: '/report-issue' },
    ],
  },
  {
    section: 'SERVICES',
    items: [
      { label: 'Browse Services', icon: Store, to: '/browse-services' },
      { label: 'My Bookings', icon: Calendar, to: '/bookings' },
      {
        label: 'Messages',
        icon: MessageCircle,
        to: '/messages',
        badge: 2,
      },
    ],
  },
];

export default function CitizenLayout({ title, children }) {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const data = await getCurrentCitizen();
        if (data?.citizen) {
          setCurrentUser(data.citizen);
        }
      } catch {
        // Not authenticated or backend offline
      }
    }
    fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await logoutCitizen();
    } catch {
      // Continue to login page even if server logout failed
    }
    navigate('/login');
  };

  const displayName = currentUser?.full_name || 'Alex Morgan';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside
        className="w-44 flex-shrink-0 flex flex-col h-full overflow-y-auto"
        style={{ backgroundColor: '#1a2744' }}
      >
        {/* Logo */}
        <div className="px-4 pt-5 pb-4 flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-500 rounded-md flex items-center justify-center flex-shrink-0">
              <Building2 size={15} className="text-white" />
            </div>
            <span className="text-white font-bold text-sm leading-tight">CityConnect</span>
          </div>
          <span className="text-gray-400 text-[9px] font-semibold tracking-widest pl-9">CITIZEN PORTAL</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 pb-2 space-y-4">
          {navItems.map((group, gi) => (
            <div key={gi}>
              {group.section && (
                <p className="text-gray-500 text-[9px] font-bold tracking-widest px-2 mb-1 mt-2 uppercase">
                  {group.section}
                </p>
              )}
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-2 py-2 rounded-lg text-xs font-medium mb-0.5 group ${isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <item.icon size={15} className="flex-shrink-0" />
                  <span className="flex-1 leading-tight">{item.label}</span>
                  {item.badge && (
                    <span className="bg-blue-500 text-white text-[9px] font-bold rounded-full px-1.5 py-0.5 leading-none">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Profile & Settings */}
        <div className="px-2 pb-2">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-2 px-2 py-2 rounded-lg text-xs font-medium ${isActive
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Settings size={15} className="flex-shrink-0" />
            <span>Profile & Settings</span>
          </NavLink>
        </div>

        {/* Footer workspace label */}
        <div className="px-4 pb-4">
          <div className="flex items-center gap-1.5 text-gray-500">
            <MapPin size={11} />
            <span className="text-[10px] leading-tight">Riverton • Citizen workspace</span>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0 z-10">
          {/* Page title */}
          <h2 className="text-sm font-semibold text-gray-800 min-w-[120px]">{title}</h2>

          {/* Search */}
          <div className="flex-1 max-w-sm mx-6">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search CityConnect"
                className="w-full bg-gray-100 rounded-full pl-8 pr-4 py-1.5 text-xs text-gray-600 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 border border-transparent"
              />
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <NavLink to="/notifications" className="relative text-gray-500 hover:text-gray-700">
              <Bell size={18} />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-blue-500 rounded-full border border-white"></span>
            </NavLink>
            <div 
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2 cursor-pointer hover:bg-gray-100/70 px-2 py-1.5 rounded-lg transition-colors"
              title="View Profile & Settings"
            >
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                {initials}
              </div>
              <div className="text-left leading-tight hidden sm:block">
                <p className="text-xs font-semibold text-gray-800">{displayName}</p>
                <p className="text-[10px] text-gray-400">Riverton resident</p>
              </div>
              <ChevronDown size={14} className="text-gray-400" />
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 font-medium cursor-pointer"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
