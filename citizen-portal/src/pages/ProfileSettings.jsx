import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CitizenLayout from '../layouts/CitizenLayout';
import { MapPin, Camera, CheckCircle, LogOut, AlertTriangle, ShieldCheck } from 'lucide-react';
import { getCurrentCitizen, logoutCitizen } from '../api/authApi';

export default function ProfileSettings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await getCurrentCitizen();
        if (res?.citizen) {
          setUser(res.citizen);
        }
      } catch {
        // Fallback or unauthenticated
      }
    }
    loadUser();
  }, []);

  const handleLogout = async () => {
    try {
      await logoutCitizen();
    } catch {}
    navigate('/login');
  };

  const fullName = user?.full_name || 'Alex Morgan';
  const email = user?.email || 'alex.morgan@email.com';
  const unitNumber = user?.unit_number || 'Apt 4B';
  const citizenId = user?.citizen_id ? `#RV-${String(user.citizen_id).padStart(4, '0')}` : '#RV-2026';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .map(p => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const nameParts = fullName.split(' ');
  const firstName = nameParts[0] || 'Alex';
  const lastName = nameParts.slice(1).join(' ') || 'Morgan';
  return (
    <CitizenLayout title="Profile & Settings">
      <div className="p-6 max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Make CityConnect yours.</h1>
            <p className="text-gray-500 text-sm mt-1">Keep your details up to date and stay in control of your account.</p>
          </div>
          <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium bg-green-50 border border-green-200 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            Resident since June 2026
          </div>
        </div>

        <div className="grid grid-cols-5 gap-4">
          {/* Main card */}
          <div className="col-span-3">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-6">
              {/* Avatar section */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="relative">
                  <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                    {initials}
                  </div>
                  <button className="absolute -bottom-1 -right-1 w-7 h-7 bg-white border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 shadow-sm">
                    <Camera size={13} className="text-gray-500" />
                  </button>
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-base">{fullName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{email}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <CheckCircle size={11} className="text-green-500" />
                    <span className="text-xs text-green-600 font-medium">Verified resident</span>
                  </div>
                </div>
              </div>

              {/* Personal info */}
              <div className="mb-5">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Personal information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">First name</label>
                    <input type="text" key={firstName} defaultValue={firstName} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">Last name</label>
                    <input type="text" key={lastName} defaultValue={lastName} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">Email address</label>
                    <input type="email" key={email} defaultValue={email} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">Unit / Apartment number</label>
                    <input type="text" key={unitNumber} defaultValue={unitNumber} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
                  </div>
                </div>

                {/* Home address */}
                <div className="mt-4">
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Home address</label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      defaultValue="18 Maple Avenue, Apt 4B, Riverton, RV 10012"
                      className="w-full border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                </div>

                {/* Language + Timezone */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">Language</label>
                    <select className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white">
                      <option>English (US)</option>
                      <option>Spanish</option>
                      <option>French</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">Time zone</label>
                    <select className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white">
                      <option>Eastern Time (ET)</option>
                      <option>Central Time (CT)</option>
                      <option>Pacific Time (PT)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Save footer */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium">
                  <CheckCircle size={13} />
                  All changes saved
                </div>
                <button className="bg-blue-500 hover:bg-blue-600 text-white font-semibold text-sm py-2 px-4 rounded-lg">
                  Save changes
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-2 space-y-3">
            {/* Logout card */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={15} className="text-amber-500" />
                <h3 className="font-semibold text-amber-800 text-sm">Log out</h3>
              </div>
              <p className="text-xs text-amber-700 mb-4 leading-relaxed">
                Logging out will end your current session. You can log back in anytime with your email and password.
              </p>
              <div className="space-y-2">
                <button 
                  onClick={() => navigate('/dashboard')}
                  className="w-full border border-amber-300 text-amber-700 font-semibold text-xs py-2 px-3 rounded-lg hover:bg-amber-100 cursor-pointer"
                >
                  Return to dashboard
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full border border-red-200 text-red-500 font-semibold text-xs py-2 px-3 rounded-lg hover:bg-red-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut size={13} /> Log out
                </button>
              </div>
            </div>

            {/* Account info */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <h3 className="font-semibold text-gray-900 text-sm mb-3">Account details</h3>
              <div className="space-y-2">
                {[
                  ['Account type', 'Citizen'],
                  ['Resident ID', citizenId],
                  ['Unit Number', unitNumber || 'Not specified'],
                  ['Verification', 'Active'],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between py-1 border-b border-gray-50">
                    <span className="text-xs text-gray-500">{label}</span>
                    <span className={`text-xs font-medium ${val === 'Active' ? 'text-green-600' : 'text-gray-800'}`}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </CitizenLayout>
  );
}
