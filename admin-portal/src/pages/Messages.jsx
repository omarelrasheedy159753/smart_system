import React, { useEffect, useState } from 'react'
import { NavLink, useParams } from 'react-router-dom'
import { Users, Briefcase } from 'lucide-react'
import AdminLayout from '../layouts/AdminLayout'
import CitizenInbox from '../components/CitizenInbox'
import ProviderInbox from '../components/ProviderInbox'
import { getComplaints, getProviderThreads } from '../api/adminApi'

// Contact registered citizens and providers, or continue existing conversations.
export default function Messages() {
  const { channel = 'citizens' } = useParams()
  const [unread, setUnread] = useState({ citizens: 0, providers: 0 })

  useEffect(() => {
    let alive = true
    const load = () => Promise.all([
      getComplaints().then((d) => d.unread).catch(() => 0),
      getProviderThreads().then((d) => d.unread).catch(() => 0),
    ]).then(([citizens, providers]) => { if (alive) setUnread({ citizens, providers }) })
    load()
    const timer = setInterval(load, 10000)
    return () => { alive = false; clearInterval(timer) }
  }, [])

  const tabs = [
    { key: 'citizens', label: 'Citizens', icon: Users },
    { key: 'providers', label: 'Providers', icon: Briefcase },
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Messages</h1>
          <p className="text-sm text-slate-500 mt-1">Contact registered citizens and service providers, or reply to existing conversations.</p>
        </div>

        <div className="inline-flex bg-white border border-slate-200 rounded-lg p-1 gap-1">
          {tabs.map(({ key, label, icon: Icon }) => (
            <NavLink key={key} to={`/messages/${key}`}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-semibold ${channel === key ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
              <Icon className="w-3.5 h-3.5" /> {label}
              {unread[key] > 0 && (
                <span className={`text-[10px] font-bold rounded-full px-1.5 ${channel === key ? 'bg-white text-blue-700' : 'bg-blue-600 text-white'}`}>{unread[key]}</span>
              )}
            </NavLink>
          ))}
        </div>

        {channel === 'providers' ? <ProviderInbox /> : <CitizenInbox />}
      </div>
    </AdminLayout>
  )
}
