import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, CheckCircle2 } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('jordan.lee@company.com')
  const [password, setPassword] = useState('••••••••••••')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    navigate('/overview')
  }

  return (
    <div className="min-h-screen flex font-sans">
      {/* Left Branding Panel */}
      <div className="w-5/12 bg-[#0f1f38] text-white p-14 flex flex-col justify-between relative select-none">
        <div>
          {/* Logo */}
          <div className="font-bold text-white text-3xl tracking-tight lowercase mb-16">
            taskly<span className="text-blue-500">.</span>
          </div>

          <div className="space-y-4 max-w-sm">
            <span className="text-[11px] font-bold text-blue-400 tracking-wider uppercase">
              Task Management, Simplified
            </span>
            <h1 className="text-4xl font-bold tracking-tight leading-tight">
              A clear head.<br />A better workday.
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed pt-1">
              One place for your priorities, your progress, and everything you'll accomplish next.
            </p>
          </div>

          {/* Focus Card */}
          <div className="mt-12 max-w-sm bg-[#162a4d] border border-blue-900/40 rounded-xl p-6 space-y-4 shadow-lg">
            <div>
              <span className="text-[10px] font-bold text-blue-400 tracking-wider uppercase block">
                A little focus goes a long way
              </span>
              <h2 className="text-base font-bold text-white mt-1">Your day, in focus</h2>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                  <span className="text-slate-200 font-medium">Review onboarding flow</span>
                </div>
                <span className="text-[10px] text-slate-400">In progress</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <span className="w-2 h-2 rounded-full bg-slate-500"></span>
                  <span className="text-slate-200 font-medium">Update design system</span>
                </div>
                <span className="text-[10px] text-slate-400">Assigned</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <span className="w-2 h-2 rounded-full bg-slate-500"></span>
                  <span className="text-slate-200 font-medium">Share weekly progress</span>
                </div>
                <span className="text-[10px] text-slate-400">Assigned</span>
              </div>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 pt-6">
          Make space for meaningful work.
        </div>
      </div>

      {/* Right Login Form */}
      <div className="w-7/12 bg-white flex flex-col justify-between p-14">
        {/* Top Header */}
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Employee workspace</span>
          <span className="font-semibold text-blue-600">Secure sign-in</span>
        </div>

        {/* Center Form Container */}
        <div className="max-w-md w-full mx-auto my-auto py-8">
          <div className="mb-8">
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block mb-2">
              Employee Portal
            </span>
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
            <p className="text-slate-500 text-sm mt-1.5">
              Sign in to see what's next on your list.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Work email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                required
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all pr-16"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-700 select-none"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end text-xs">
              <a href="#" className="font-semibold text-blue-600 hover:text-blue-700">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-sm transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
            >
              Sign in
            </button>

            <p className="text-center text-xs text-slate-400 pt-1">
              Use your company email and password to continue.
            </p>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-400">
          Need access? <a href="#" className="text-slate-600 hover:text-slate-900 font-medium">Contact your administrator.</a>
        </div>
      </div>
    </div>
  )
}
