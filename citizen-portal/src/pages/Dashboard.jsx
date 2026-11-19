import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CitizenLayout from '../layouts/CitizenLayout';
import { Bus, AlertCircle, Calendar, ArrowRight, MapPin, Wrench, FileText } from 'lucide-react';
import { getCurrentCitizen } from '../api/authApi';

const buses = [
  { num: '24', color: 'bg-green-100 text-green-700', route: 'Riverside via City Hall', status: 'On time', statusColor: 'text-green-600', mins: '3 min' },
  { num: '12', color: 'bg-blue-100 text-blue-700', route: 'Northside via Central Park', status: 'On time', statusColor: 'text-green-600', mins: '8 min' },
  { num: '08', color: 'bg-amber-100 text-amber-700', route: 'University Express', status: '2 min delay', statusColor: 'text-amber-600', mins: '12 min' },
];

const notifications = [
  { icon: Wrench, text: 'Your repair is confirmed', sub: 'ClearFlow Plumbing • Kitchen sink repair', time: '8:12 AM', color: 'text-green-500', bg: 'bg-green-50' },
  { icon: FileText, text: 'Maple Avenue report updated', sub: 'Roads & Maintenance has responded', time: '8:45 AM', color: 'text-blue-500', bg: 'bg-blue-50' },
  { icon: Bus, text: 'Route 08: minor delays', sub: 'Expect 2-min delay on University Road', time: '8:20 AM', color: 'text-amber-500', bg: 'bg-amber-50' },
];

export default function Dashboard() {
  const [citizenName, setCitizenName] = useState('Alex');

  useEffect(() => {
    async function loadCitizen() {
      try {
        const data = await getCurrentCitizen();
        if (data?.citizen?.full_name) {
          const firstName = data.citizen.full_name.split(' ')[0];
          setCitizenName(firstName);
        }
      } catch {
        // Fallback to default
      }
    }
    loadCitizen();
  }, []);

  return (
    <CitizenLayout title="Citizen Dashboard">
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Good morning, {citizenName} 👋</h1>
            <p className="text-gray-500 text-sm mt-1">Monday, November 2, 2026 • Here's what's happening in your city.</p>
          </div>
          <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium bg-green-50 border border-green-200 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            All city systems operational
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Bus, label: 'Track a bus', sub: 'Real-time arrivals', to: '/live-tracking', color: 'text-blue-500', bg: 'bg-blue-50' },
            { icon: AlertCircle, label: 'Report an issue', sub: 'Help your neighborhood', to: '/report-issue', color: 'text-orange-500', bg: 'bg-orange-50' },
            { icon: Calendar, label: 'Book a service', sub: 'Trusted local providers', to: '/browse-services', color: 'text-green-500', bg: 'bg-green-50' },
          ].map((a) => (
            <Link
              key={a.label}
              to={a.to}
              className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-blue-200 flex flex-col gap-3"
            >
              <div className={`w-10 h-10 ${a.bg} rounded-lg flex items-center justify-center`}>
                <a.icon size={20} className={a.color} />
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{a.label}</p>
                <p className="text-gray-500 text-xs">{a.sub}</p>
              </div>
              <div className="flex items-center gap-1 text-blue-500 text-xs font-medium">
                <ArrowRight size={13} />
              </div>
            </Link>
          ))}
        </div>

        {/* Two column */}
        <div className="grid grid-cols-5 gap-4">
          {/* Left 3/5 */}
          <div className="col-span-3 space-y-4">
            {/* Buses near you */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-gray-900 text-sm">Buses near you</h3>
                <Link to="/live-tracking" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                  Live tracking <ArrowRight size={11} />
                </Link>
              </div>
              <p className="text-xs text-gray-400 mb-3 flex items-center gap-1">
                <MapPin size={11} /> Central Station • 4 min walk from home
              </p>
              <table className="w-full text-xs">
                <tbody className="divide-y divide-gray-50">
                  {buses.map((b) => (
                    <tr key={b.num}>
                      <td className="py-2.5">
                        <span className={`${b.color} font-bold rounded-md px-2 py-0.5 text-xs`}>{b.num}</span>
                      </td>
                      <td className="py-2.5 pl-3 text-gray-700 font-medium">{b.route}</td>
                      <td className={`py-2.5 pl-3 font-medium ${b.statusColor}`}>{b.status}</td>
                      <td className="py-2.5 pl-3 text-gray-500 text-right font-medium">{b.mins}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Next booking */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 text-sm">Your next booking</h3>
                <Link to="/bookings" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                  All bookings <ArrowRight size={11} />
                </Link>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Wrench size={18} className="text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 text-sm">Kitchen sink repair</p>
                  <p className="text-xs text-gray-500">ClearFlow Plumbing <span className="text-gray-400">• #BK-2048</span></p>
                  <p className="text-xs text-gray-500 mt-1">Wed, Nov 4 • 10:00–11:00 AM</p>
                </div>
                <span className="text-xs font-medium text-green-600 bg-green-50 rounded-full px-2.5 py-0.5 flex items-center gap-1 flex-shrink-0">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>Confirmed
                </span>
              </div>
            </div>
          </div>

          {/* Right 2/5 */}
          <div className="col-span-2 space-y-4">
            {/* Your reports */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 text-sm">Your reports</h3>
                <Link to="/my-reports" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                  My reports <ArrowRight size={11} />
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[['04', 'Submitted', 'text-gray-700'], ['02', 'In progress', 'text-blue-600'], ['02', 'Resolved', 'text-green-600']].map(([n, l, c]) => (
                  <div key={l} className="text-center bg-gray-50 rounded-lg p-2">
                    <p className={`text-lg font-bold ${c}`}>{n}</p>
                    <p className="text-[10px] text-gray-500">{l}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-50 pt-3">
                <p className="font-medium text-gray-900 text-xs">Pothole on Maple Avenue</p>
                <p className="text-[11px] text-gray-400">#ISS-1042 • Updated today</p>
                <span className="inline-flex items-center gap-1 text-[11px] text-blue-600 font-medium mt-1">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>In progress
                </span>
              </div>
            </div>

            {/* Latest notifications */}
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 text-sm">Latest notifications</h3>
                <Link to="/notifications" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
                  View all <ArrowRight size={11} />
                </Link>
              </div>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div key={n.text} className="flex items-start gap-2.5">
                    <div className={`w-7 h-7 ${n.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <n.icon size={13} className={n.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 leading-tight">{n.text}</p>
                      <p className="text-[11px] text-gray-400 mt-0.5">{n.time}</p>
                    </div>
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
