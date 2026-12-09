import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { apiRequest } from '../api/client'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  async function submit(event) {
    event.preventDefault(); if (saving) return
    setSaving(true); setError('')
    try {
      await apiRequest('/auth/login', { method:'POST', body:JSON.stringify({ email, password }) })
      const from = location.state?.from
      navigate(typeof from === 'string' && /^\/(tasks|overview|history|profile)(\/|$)/.test(from) ? from : '/overview', { replace:true })
    } catch(err) { setError(err.message); setSaving(false) }
  }
  return <div className="min-h-screen grid lg:grid-cols-2 bg-white"><div className="hidden lg:flex bg-[#0f1f38] text-white p-16 flex-col justify-between"><span className="text-2xl font-bold">CityConnect</span><div><p className="text-blue-300 text-xs uppercase tracking-widest mb-4">Employee workspace</p><h1 className="text-4xl font-bold leading-tight">Your assignments.<br/>Your workday.</h1><p className="text-slate-300 mt-5 max-w-md">See work assigned by your provider, review booking details and keep your team updated.</p></div><p className="text-xs text-slate-400">All appointment times are shown in Cairo.</p></div><main className="flex items-center justify-center p-8"><form onSubmit={submit} className="w-full max-w-sm space-y-5"><div><p className="text-xs text-blue-600 font-semibold">EMPLOYEE PORTAL</p><h2 className="text-3xl font-bold text-slate-900 mt-2">Sign in</h2><p className="text-sm text-slate-500 mt-2">Use the employee email and password created by your provider.</p></div><label className="block text-xs font-semibold text-slate-700">Work email<input type="email" required autoComplete="username" value={email} onChange={(e)=>setEmail(e.target.value)} className="w-full mt-2 border border-slate-200 rounded-lg px-3 py-3 text-sm"/></label><label className="block text-xs font-semibold text-slate-700">Password<input type="password" required autoComplete="current-password" value={password} onChange={(e)=>setPassword(e.target.value)} className="w-full mt-2 border border-slate-200 rounded-lg px-3 py-3 text-sm"/></label>{error && <p role="alert" className="p-3 bg-rose-50 text-rose-700 rounded-lg text-xs">{error}</p>}<button disabled={saving} className="w-full flex gap-2 items-center justify-center bg-blue-600 text-white rounded-lg py-3 text-sm font-semibold disabled:opacity-50">{saving && <Loader2 size={15} className="animate-spin"/>}{saving?'Signing in...':'Sign in'}</button></form></main></div>
}
