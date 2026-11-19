import React, { useState } from 'react'
import AdminLayout from '../layouts/AdminLayout'
import { 
  User, 
  Mail, 
  Phone, 
  ShieldCheck, 
  Lock, 
  Bell, 
  Save, 
  Key, 
  Building2, 
  CheckCircle2 
} from 'lucide-react'

export default function AdminProfile() {
  const [savedMessage, setSavedMessage] = useState('')
  const [formData, setFormData] = useState({
    firstName: 'Alex',
    lastName: 'Morgan',
    email: 'alex.morgan@brookfield.gov',
    phone: '+1 (555) 010-8800',
    role: 'Chief City Systems Administrator',
    department: 'Urban Operations & IT Infrastructure'
  })

  const [passwords, setPasswords] = useState({
    current: '',
    newPass: '',
    confirmPass: ''
  })

  const handleSaveProfile = (e) => {
    e.preventDefault()
    setSavedMessage('Profile details successfully updated!')
    setTimeout(() => setSavedMessage(''), 3500)
  }

  const handleSavePassword = (e) => {
    e.preventDefault()
    setSavedMessage('Security credentials successfully updated!')
    setPasswords({ current: '', newPass: '', confirmPass: '' })
    setTimeout(() => setSavedMessage(''), 3500)
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Profile & settings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your administrator account credentials, municipal role and notification preferences.
          </p>
        </div>

        {savedMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-semibold flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{savedMessage}</span>
            </span>
            <button onClick={() => setSavedMessage('')} className="text-emerald-700 hover:text-emerald-900 font-bold">✕</button>
          </div>
        )}

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Admin Identity Card (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm text-center">
              <div className="w-24 h-24 mx-auto rounded-full bg-blue-100 text-blue-700 font-bold text-3xl flex items-center justify-center border-4 border-blue-50 shadow-inner">
                AM
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-4">Alex Morgan</h2>
              <p className="text-xs text-slate-500 font-medium">alex.morgan@brookfield.gov</p>

              <div className="mt-3 flex items-center justify-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Active administrator
                </span>
              </div>

              <div className="border-t border-slate-100 mt-5 pt-5 text-left space-y-3.5 text-xs">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Security Clearance
                  </span>
                  <div className="flex items-center gap-2 text-slate-800 font-semibold">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>Level 4 · Full Municipal Authority</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Assigned Office
                  </span>
                  <div className="flex items-center gap-2 text-slate-700">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <span>City Hall, 4th Floor · Exec Office</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                    Active Session
                  </span>
                  <div className="text-slate-500">
                    Logged in via Brookfield SSO · IP 192.168.1.42
                  </div>
                </div>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-3.5 text-xs">
              <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-600" />
                <span>Notification Alerts</span>
              </h3>

              <div className="space-y-3 pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-0" />
                  <div>
                    <span className="font-medium text-slate-800 block">Critical City Alerts</span>
                    <span className="text-[11px] text-slate-400">Immediate push alerts for Urgent category issues</span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-0" />
                  <div>
                    <span className="font-medium text-slate-800 block">Daily Morning Briefing</span>
                    <span className="text-[11px] text-slate-400">Receive 08:00 AM summary of pending requests</span>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-0" />
                  <div>
                    <span className="font-medium text-slate-800 block">Transit Delays</span>
                    <span className="text-[11px] text-slate-400">Alerts when route adherence falls below 90%</span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Forms (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Personal Details Form */}
            <form onSubmit={handleSaveProfile} className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <h3 className="font-semibold text-slate-800 text-sm">Personal details</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">First name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Last name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Official municipal email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Contact phone number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Position title</label>
                  <input
                    type="text"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Municipal Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save changes</span>
                </button>
              </div>
            </form>

            {/* Password & Security Form */}
            <form onSubmit={handleSavePassword} className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-4">
              <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                <Key className="w-4 h-4 text-blue-600" />
                <span>Password & Authentication</span>
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Current password</label>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    value={passwords.current}
                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    className="w-full sm:w-1/2 px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">New password</label>
                    <input
                      type="password"
                      placeholder="Minimum 8 characters"
                      value={passwords.newPass}
                      onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">Confirm new password</label>
                    <input
                      type="password"
                      placeholder="Re-enter new password"
                      value={passwords.confirmPass}
                      onChange={(e) => setPasswords({ ...passwords, confirmPass: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Last updated 45 days ago
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Update password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

