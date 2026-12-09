import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Users, MessageSquare, Landmark } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import CitizenComplaints from '../components/CitizenComplaints'
import AdminChat from '../components/AdminChat'
import { getAdminUnread } from '../api/adminMessagesApi'

// Citizen messages to this provider + the direct conversation with the city administration
export default function Messages() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('with') === 'admin' ? 'admin' : 'citizens'
  const [adminUnread, setAdminUnread] = useState(0)

  useEffect(() => {
    let alive = true
    const load = () => getAdminUnread().then((n) => { if (alive) setAdminUnread(n) }).catch(() => {})
    load()
    const timer = setInterval(load, 10000)
    return () => { alive = false; clearInterval(timer) }
  }, [tab])

  const tabs = [
    { key: 'citizens', label: 'Citizens', icon: MessageSquare, badge: 0 },
    { key: 'admin', label: 'City administration', icon: Landmark, badge: tab === 'admin' ? 0 : adminUnread },
  ]

  return (
    <ProviderLayout title="Messages" breadcrumb="Messages">
      <div className="space-y-4 max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex bg-white border border-slate-200 rounded-lg p-1 gap-1">
            {tabs.map(({ key, label, icon: Icon, badge }) => (
              <button key={key} onClick={() => setParams(key === 'admin' ? { with: 'admin' } : {})}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-semibold ${tab === key ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                <Icon className="w-3.5 h-3.5" /> {label}
                {badge > 0 && <span className="text-[10px] font-bold rounded-full px-1.5 bg-blue-600 text-white">{badge}</span>}
              </button>
            ))}
          </div>
          <Link to="/employees/communication" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline">
            <Users className="w-3.5 h-3.5" /> Message employees →
          </Link>
        </div>
        {tab === 'admin' ? <AdminChat /> : <CitizenComplaints />}
      </div>
    </ProviderLayout>
  )
}
