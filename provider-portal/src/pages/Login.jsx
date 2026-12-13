import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Building2, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react'
import { loginProvider } from '../api/authApi'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await loginProvider({ email: email.trim(), password })
      // Back to the page that asked for login, or the dashboard
      const from = location.state?.from
      navigate(from ? `${from.pathname}${from.search || ''}` : '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex font-sans">
      {/* Left Branding Panel */}
      <div className="w-5/12 bg-[#13223f] text-white p-12 flex flex-col justify-between relative overflow-hidden">
        <div>
          {/* Brand */}
          <div className="flex items-center space-x-2.5 mb-16">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-semibold text-white tracking-tight text-xl">CityConnect</span>
          </div>

          <div className="space-y-4 max-w-sm">
            <span className="inline-block px-2.5 py-1 bg-cyan-950/60 text-cyan-400 text-xs font-semibold rounded tracking-wider uppercase border border-cyan-800/40">
              Service Provider Portal
            </span>
            <h1 className="text-4xl font-bold tracking-tight leading-tight">
              Better services.<br />A connected city.
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed pt-2">
              Your people, services and fleet — connected in one place. Keep your city moving, every day.
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-400">
          Trusted by local providers. Built for public service.
        </div>
      </div>

      {/* Right Login Form */}
      <div className="w-7/12 bg-white flex flex-col justify-between p-12">
        <div className="max-w-md w-full mx-auto my-auto py-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
            <p className="text-slate-500 text-sm mt-1.5">Sign in to your provider workspace.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-700" role="alert">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Work email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="name@company.com"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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
              <a href="#forgot" className="text-blue-600 font-semibold hover:underline">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2.5 px-4 rounded-lg text-sm transition-colors shadow-sm flex items-center justify-center space-x-1.5"
            >
              <span>{submitting ? 'Signing in...' : 'Log in'}</span>
              {!submitting && <span>→</span>}
            </button>

            <div className="flex items-center space-x-2 pt-2 text-[11px] text-slate-400 justify-center">
              <ShieldCheck className="w-4 h-4 text-slate-400" />
              <span>Secure access for authorized service providers.</span>
            </div>
          </form>
        </div>

        <div className="text-center text-xs text-slate-500">
          Need access help?{' '}
          <a href="#support" className="text-blue-600 font-semibold hover:underline">
            Contact CityConnect support
          </a>
        </div>
      </div>
    </div>
  )
}

