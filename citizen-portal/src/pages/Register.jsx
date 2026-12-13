import React, { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  ArrowRight,
  Info,
  ArrowUpRight,
  AlertCircle,
  Loader2,
  Check,
  Clock
} from 'lucide-react'
import cityNightImg from '../assets/city-night.jpg'
import { registerCitizen } from '../api/authApi'

export default function Register() {
  const fileInputRef = useRef(null)

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [unitNumber, setUnitNumber] = useState('')
  const [nationalIdNumber, setNationalIdNumber] = useState('')
  const [phone, setPhone] = useState('')
  const [nationalIdFile, setNationalIdFile] = useState(null)
  const [submitted, setSubmitted] = useState(null)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const hasMinLength = password.length >= 8
  const hasUppercase = /[A-Z]/.test(password)
  const hasLowercase = /[a-z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  const isPasswordValid = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecial

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setNationalIdFile(e.target.files[0])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!hasMinLength) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (!hasUppercase) {
      setError('Password must contain at least one uppercase letter (A-Z).')
      return
    }
    if (!hasLowercase) {
      setError('Password must contain at least one lowercase letter (a-z).')
      return
    }
    if (!hasNumber) {
      setError('Password must contain at least one number (0-9).')
      return
    }
    if (!hasSpecial) {
      setError('Password must contain at least one special character (%#!&$).')
      return
    }

    if (!/^\d{14}$/.test(nationalIdNumber.replace(/[\s-]/g, ''))) {
      setError('Enter your 14-digit national ID number.')
      return
    }
    if (!unitNumber.trim()) {
      setError('Enter your unit number.')
      return
    }
    if (!nationalIdFile) {
      setError('Upload a photo or scan of your national ID.')
      return
    }

    setLoading(true)
    try {
      const data = await registerCitizen({
        full_name: fullName,
        email,
        password,
        unit_number: unitNumber.trim(),
        national_id_number: nationalIdNumber.replace(/[\s-]/g, ''),
        phone: phone.trim(),
      }, nationalIdFile)
      setSubmitted({ email: data.citizen?.email || email, message: data.message })
    } catch (err) {
      setError(err.message || 'Failed to register. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex font-sans bg-white">
      <div className="hidden lg:flex lg:w-5/12 bg-[#13223f] text-white p-12 flex-col justify-between relative overflow-hidden select-none">
        <div>
          <div className="flex items-center space-x-2.5 mb-8">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-white tracking-tight text-lg leading-tight block">CityConnect</span>
              <span className="text-[9px] text-slate-400 font-semibold tracking-wider block">CITIZEN PORTAL</span>
            </div>
          </div>

          <div className="inline-flex items-center space-x-2 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-[11px] font-semibold text-slate-200 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
            <span>YOUR CITY. ONE CONNECTION.</span>
          </div>

          <div className="space-y-3 mb-6 max-w-md">
            <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight">
              A smarter city.<br />A simpler everyday.
            </h1>
            <p className="text-slate-300 text-xs xl:text-sm leading-relaxed">
              Your commute, your neighborhood, your services. Everything Riverton has to offer, connected.
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 max-w-md bg-slate-900">
            <img
              src={cityNightImg}
              alt="Riverton illuminated waterfront and city transit at night"
              className="w-full h-52 xl:h-60 object-cover"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 max-w-md pt-6">
          <span>Built for Riverton. Designed for you.</span>
          <Shield className="w-4 h-4 text-slate-400" />
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between min-h-screen">
        <header className="px-8 lg:px-12 py-4 border-b border-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-500 font-medium">Riverton citizen portal</span>
          <a href="#" className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1">
            <span>Help & support</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </header>

        <div className="flex-1 flex items-center justify-center px-8 lg:px-12 py-8 overflow-y-auto">
          <div className="w-full max-w-md space-y-5">
            <div>
              <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block mb-1">
                WELCOME TO CITYCONNECT
              </span>
              <h2 className="text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
                Create your citizen account.
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                One account for your everyday city life.
              </p>
            </div>

            {submitted ? (
              <div className="space-y-4 text-xs">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-amber-900 text-sm">Waiting for approval</h3>
                    <p className="text-amber-800 mt-1 leading-relaxed">{submitted.message}</p>
                  </div>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
                  <Mail className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-slate-600 leading-relaxed">
                    We will send the result to <span className="font-semibold text-slate-900">{submitted.email}</span>.
                    You can log in after you receive the approval e-mail.
                  </p>
                </div>
                <Link to="/login" className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs flex items-center justify-center gap-1.5">
                  Back to login <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg flex items-center gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                    className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="national-id-number" className="block font-semibold text-slate-700 mb-1">National ID number</label>
                  <input
                    id="national-id-number"
                    type="text"
                    inputMode="numeric"
                    maxLength={20}
                    value={nationalIdNumber}
                    onChange={(e) => setNationalIdNumber(e.target.value)}
                    placeholder="14-digit ID number"
                    required
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block font-semibold text-slate-700 mb-1">Phone number</label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+20 100 000 0000"
                    required
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Unit number</label>
                  <input
                    type="text"
                    value={unitNumber}
                    onChange={(e) => setUnitNumber(e.target.value)}
                    required
                    placeholder="Enter unit number"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">National ID</label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*,.pdf"
                  />
                  <div
                    onClick={() => fileInputRef.current && fileInputRef.current.click()}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg flex items-center justify-between cursor-pointer hover:border-slate-300 transition-colors"
                  >
                    <span className="text-slate-400 truncate max-w-[110px] text-[11px]">
                      {nationalIdFile ? nationalIdFile.name : 'Upload national ID'}
                    </span>
                    <button
                      type="button"
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded text-[11px] transition-colors pointer-events-none"
                    >
                      Choose file
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    required
                    className="w-full pl-9 pr-10 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {/* Password requirements indicators */}
                <div className="mt-2 space-y-1 bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    Password requirements:
                  </p>
                  <div className="grid grid-cols-2 gap-1 text-[11px]">
                    <span className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasMinLength ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                        {hasMinLength ? '✓' : '•'}
                      </span>
                      At least 8 characters
                    </span>

                    <span className={`flex items-center gap-1.5 ${hasUppercase ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasUppercase ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                        {hasUppercase ? '✓' : '•'}
                      </span>
                      Uppercase letter (A-Z)
                    </span>

                    <span className={`flex items-center gap-1.5 ${hasLowercase ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasLowercase ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                        {hasLowercase ? '✓' : '•'}
                      </span>
                      Lowercase letter (a-z)
                    </span>

                    <span className={`flex items-center gap-1.5 ${hasNumber ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasNumber ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                        {hasNumber ? '✓' : '•'}
                      </span>
                      One number (0-9)
                    </span>

                    <span className={`col-span-2 flex items-center gap-1.5 ${hasSpecial ? 'text-emerald-600 font-medium' : 'text-slate-400'}`}>
                      <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] ${hasSpecial ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                        {hasSpecial ? '✓' : '•'}
                      </span>
                      Special character (e.g. % # ! & $)
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Confirm password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    required
                    className="w-full pl-9 pr-10 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>


              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-blue-500/20 cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <span>→ Create Account</span>
                )}
              </button>

              {/* Login Link */}
              <p className="text-center text-xs text-slate-500 pt-1">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-blue-600 hover:underline">
                  Log in
                </Link>
              </p>

              {/* Info Security Callout */}
              <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3.5 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-blue-900 text-xs">Your information stays protected</h3>
                  <p className="text-blue-700/80 text-[11px] mt-0.5 leading-snug">
                    Secure access to trusted city services. We'll never share your personal details.
                  </p>
                </div>
              </div>
            </form>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="px-8 lg:px-12 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
          <span>© 2026 City of Riverton</span>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-600 transition-colors">Privacy</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-600 transition-colors">Accessibility</a>
          </div>
        </footer>
      </div>
    </div>
  )
}
