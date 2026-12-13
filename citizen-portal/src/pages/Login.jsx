import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Building2, Shield, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import cityNightImg from '../assets/city-night.jpg';
import { loginCitizen } from '../api/authApi';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }

    setLoading(true);
    try {
      await loginCitizen({ email, password });
      const from = location.state?.from;
      const destination = from?.pathname?.startsWith('/') && !from.pathname.startsWith('//')
        ? `${from.pathname}${from.search || ''}${from.hash || ''}`
        : '/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div
        className="hidden lg:flex lg:w-5/12 flex-col p-8 relative overflow-hidden"
        style={{ backgroundColor: '#1a2744' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">CityConnect</p>
            <p className="text-gray-400 text-[9px] tracking-widest">CITIZEN PORTAL</p>
          </div>
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1 text-xs text-gray-300 w-fit mb-8">
          <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
          YOUR CITY. ONE CONNECTION.
        </div>

        {/* Hero text */}
        <h1 className="text-white text-3xl font-bold leading-tight mb-4">
          A smarter city.<br />A simpler everyday.
        </h1>
        <p className="text-gray-400 text-sm leading-relaxed mb-8">
          CityConnect brings Riverton's essential services together — transportation, issue reporting, local service booking, and more — all in one place.
        </p>

        {/* Night Waterfront Photo Card */}
        <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 mb-6 bg-slate-900">
          <img 
            src={cityNightImg} 
            alt="Riverton illuminated waterfront and city transit at night" 
            className="w-full h-52 object-cover"
          />
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 text-gray-500 text-xs">
          <Shield size={12} />
          <span>Built for Riverton. Designed for you.</span>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between px-8 py-4 border-b border-gray-100">
          <span className="text-sm font-semibold text-gray-700">Riverton citizen portal</span>
          <a href="#" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
            Help &amp; support <ArrowRight size={12} />
          </a>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-8 py-10">
          <div className="w-full max-w-sm">
            {/* Label */}
            <div className="text-green-500 text-xs font-bold tracking-widest uppercase mb-2">
              Welcome to CityConnect
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Your city starts here.</h1>
            <p className="text-gray-500 text-sm mb-8">Sign in to manage your everyday city life.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg flex items-center gap-2 text-xs">
                  <AlertCircle size={15} className="flex-shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Email */}
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Email address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                    placeholder="you@email.com"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full border border-gray-200 rounded-lg pl-9 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={() => setRemember(!remember)}
                    className="rounded border-gray-300 text-blue-500 focus:ring-blue-200"
                  />
                  Remember me
                </label>
                <Link to="/forgot-password" className="text-xs text-blue-500 hover:underline">
                  Forgot Password?
                </Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 text-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <ArrowRight size={15} />
                    <span>Login</span>
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-6">
              Need access?{' '}
              <span className="text-gray-600">Contact the Riverton citizen help desk.</span>
            </p>

            <div className="mt-4 text-center text-xs text-gray-400">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-500 hover:underline">Register here</Link>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-8 py-4 border-t border-gray-100">
          <span className="text-xs text-gray-400">© 2026 City of Riverton</span>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <a href="#" className="hover:text-gray-600">Privacy</a>
            <span>•</span>
            <a href="#" className="hover:text-gray-600">Accessibility</a>
          </div>
        </div>
      </div>
    </div>
  );
}
