import { useState } from 'react';
import CitizenLayout from '../layouts/CitizenLayout';
import { CheckCheck, Wrench, FileText, Bus, Bell, ArrowRight, CheckCircle, Settings } from 'lucide-react';

const tabs = ['All notifications', 'Unread (3)', 'Transportation', 'Reports', 'Bookings', 'City updates'];

const todayNotifs = [
  {
    icon: Wrench,
    color: 'text-green-500',
    bg: 'bg-green-50',
    title: 'Your repair appointment is confirmed',
    time: '8:12 AM',
    text: 'ClearFlow Plumbing • Kitchen sink repair on Nov 4, 10:00–11:00 AM at 18 Maple Avenue.',
    tag: 'Bookings',
    unread: true,
  },
  {
    icon: FileText,
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    title: 'Your Maple Avenue report has an update',
    time: '8:45 AM',
    text: 'The Roads & Maintenance team has reviewed your report #ISS-1042 and assigned it for repair.',
    tag: 'Reports',
    unread: true,
  },
  {
    icon: Bus,
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    title: 'Route 08 is experiencing minor delays',
    time: '8:20 AM',
    text: 'Expect up to 2-minute delays on Route 08 (University Express) due to roadworks on University Road.',
    tag: 'Transportation',
    unread: true,
  },
];

const earlierNotifs = [
  {
    icon: CheckCircle,
    color: 'text-purple-500',
    bg: 'bg-purple-50',
    title: 'GreenRoots Garden Care service completed',
    time: 'Oct 24',
    text: 'Your seasonal garden care service has been completed. Leave a review to help others.',
    tag: 'Bookings',
    unread: false,
  },
  {
    icon: Bell,
    color: 'text-gray-500',
    bg: 'bg-gray-100',
    title: 'New city service available: Riverton Pool reopening',
    time: 'Oct 20',
    text: 'The Riverside Community Pool has reopened for the season. Book your sessions via CityConnect.',
    tag: 'City updates',
    unread: false,
  },
];

export default function Notifications() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <CitizenLayout title="Notifications">
      <div className="p-6 max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Everything you need to know.</h1>
            <p className="text-gray-500 text-sm mt-1">Your latest updates from transport, services, and city teams.</p>
          </div>
          <button className="flex items-center gap-1.5 border border-gray-200 text-gray-700 font-medium text-xs py-2 px-3 rounded-lg hover:bg-gray-50">
            <CheckCheck size={14} /> Mark All Read
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-gray-200 overflow-x-auto pb-0">
          {tabs.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px whitespace-nowrap ${
                activeTab === i ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-5 gap-4">
          {/* Notifications list */}
          <div className="col-span-4 space-y-4">
            {/* Today */}
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Today • November 2</p>
              <div className="space-y-2">
                {todayNotifs.map((n) => (
                  <div
                    key={n.title}
                    className={`bg-white border rounded-xl shadow-sm p-4 hover:shadow-md transition-all ${
                      n.unread ? 'border-blue-100' : 'border-gray-100'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {n.unread && <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5"></div>}
                      {!n.unread && <div className="w-2 h-2 flex-shrink-0"></div>}
                      <div className={`w-9 h-9 ${n.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                        <n.icon size={16} className={n.color} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-gray-900 text-sm">{n.title}</p>
                          <span className="text-[11px] text-gray-400 flex-shrink-0">{n.time}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{n.text}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-[11px] text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">{n.tag}</span>
                          <a href="#" className="text-xs text-blue-500 hover:underline flex items-center gap-0.5 font-medium">
                            View details <ArrowRight size={11} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Earlier */}
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Earlier</p>
              <div className="space-y-2">
                {earlierNotifs.map((n) => (
                  <div key={n.title} className="bg-white border border-gray-100 rounded-xl shadow-sm p-4 hover:shadow-md transition-all">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 flex-shrink-0"></div>
                      <div className={`w-9 h-9 ${n.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                        <n.icon size={16} className={n.color} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-gray-900 text-sm">{n.title}</p>
                          <span className="text-[11px] text-gray-400 flex-shrink-0">{n.time}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{n.text}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-[11px] text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">{n.tag}</span>
                          <a href="#" className="text-xs text-blue-500 hover:underline flex items-center gap-0.5 font-medium">
                            View details <ArrowRight size={11} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-span-1 space-y-3">
            <div className="bg-white border border-gray-100 rounded-xl shadow-sm p-4">
              <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
                <Bell size={16} className="text-blue-500" />
              </div>
              <h3 className="font-semibold text-gray-900 text-sm mb-1">Your updates, your way</h3>
              <p className="text-xs text-gray-500 mb-3">Choose which alerts you receive and how you receive them.</p>
              <a href="#" className="text-xs text-blue-500 hover:underline flex items-center gap-1 font-medium">
                <Settings size={11} /> Manage preferences
              </a>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <CheckCircle size={13} className="text-green-500" />
                <span className="text-xs font-semibold text-green-800">No critical city alerts</span>
              </div>
              <p className="text-[11px] text-green-700">Riverton's essential services are operating normally. Emergency alerts will always appear here.</p>
            </div>
          </div>
        </div>
      </div>
    </CitizenLayout>
  );
}
