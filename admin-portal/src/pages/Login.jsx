import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Building2, Lock, Eye, EyeOff, ShieldCheck, Users, Bus, MapPin, Loader2 } from 'lucide-react'
import { loginAdmin } from '../api/adminApi'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')
    try {
      await loginAdmin(email.trim(), password)
      const from = location.state?.from
      navigate(typeof from === 'string' && from.startsWith('/') && from !== '/login' ? from : '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex font-sans">
      {/* Left Branding Panel */}
      <div className="w-5/12 bg-[#13223f] text-white p-12 flex flex-col justify-between relative overflow-hidden">
        <div>
          {/* Brand */}
          <div className="flex items-center space-x-2.5 mb-14">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-bold text-white tracking-tight text-xl">CityConnect</span>
          </div>

          <div className="space-y-4 max-w-sm">
            <span className="text-[11px] font-bold text-blue-400 tracking-wider uppercase">
              Connected City. Better Every Day.
            </span>
            <h1 className="text-4xl font-bold tracking-tight leading-tight">
              One city. Many services.<br />One connected view.
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed pt-1">
              The workspace for the people who keep Brookfield moving, connected, and cared for.
            </p>
          </div>

          {/* City skyline illustration */}
          <div className="relative mt-10 h-40 max-w-sm flex items-end justify-center space-x-2">
            <div className="w-12 h-24 bg-slate-700/60 rounded-t-md relative flex items-center justify-center">
              <div className="absolute -top-3 w-6 h-6 rounded-full bg-emerald-500/90 text-white flex items-center justify-center shadow">
                <Users className="w-3 h-3" />
              </div>
            </div>
            <div className="w-16 h-32 bg-slate-600/70 rounded-t-md relative flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-blue-400/80 rounded-full my-1"></div>
            </div>
            <div className="w-16 h-40 bg-blue-600 rounded-t-md relative flex items-center justify-center shadow-lg">
              <div className="absolute -top-3 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                <Bus className="w-3 h-3" />
              </div>
            </div>
            <div className="w-14 h-28 bg-slate-700/60 rounded-t-md relative flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-blue-400/80 rounded-full my-1"></div>
            </div>
            <div className="w-12 h-20 bg-slate-700/50 rounded-t-md relative flex items-center justify-center">
              <div className="absolute -top-3 w-6 h-6 rounded-full bg-emerald-500/90 text-white flex items-center justify-center shadow">
                <MapPin className="w-3 h-3" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-6">
          <div className="flex items-center space-x-2 text-xs text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="font-semibold text-white">Built for public service</span>
              <p className="text-[11px] text-slate-400">Secure access. Clear oversight. Stronger communities.</p>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 pt-1">
            © 2026 CityConnect · Brookfield City Administration
          </div>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="w-7/12 bg-white flex flex-col justify-between p-12">
        <div className="max-w-md w-full mx-auto my-auto py-8">
          <div className="mb-8">
            <div className="inline-flex items-center space-x-1.5 text-blue-600 text-xs font-bold uppercase tracking-wider mb-2">
              <Lock className="w-3.5 h-3.5" />
              <span>Administrator Access</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
            <p className="text-slate-500 text-sm mt-1.5">
              Sign in to manage your city's services and stay connected to your community.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email address</label>
              <input
                type="email"
                autoComplete="username"
                placeholder="you@brookfield.gov"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center space-x-2 text-slate-600 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5" />
                <span>Remember me</span>
              </label>
              <a href="#reset" className="text-blue-600 font-semibold hover:underline">
                Reset password
              </a>
            </div>

            {error && <p role="alert" className="bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors shadow-sm flex items-center justify-center space-x-1.5"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{loading ? 'Signing in...' : 'Log in'}</span>
              {!loading && <span>→</span>}
            </button>
          </form>
        </div>

        <div className="text-center text-xs text-slate-500">
          Having trouble signing in?{' '}
          <a href="#support" className="text-blue-600 font-semibold hover:underline">
            Contact IT support
          </a>
        </div>
      </div>
    </div>
  )
}

