import { Link } from 'react-router-dom';
import { Mail, Building2, Shield, ArrowRight, ArrowLeft, Key, Send } from 'lucide-react';

export default function ForgotPassword() {
  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div
        className="hidden lg:flex lg:w-5/12 flex-col p-8 relative overflow-hidden"
        style={{ backgroundColor: '#1a2744' }}
      >
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">CityConnect</p>
            <p className="text-gray-400 text-[9px] tracking-widest">CITIZEN PORTAL</p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1 text-xs text-gray-300 w-fit mb-8">
          <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
          YOUR CITY. ONE CONNECTION.
        </div>
        <h1 className="text-white text-3xl font-bold leading-tight mb-4">
          A smarter city.<br />A simpler everyday.
        </h1>
        <p className="text-gray-400 text-sm leading-relaxed mb-8">
          Secure access to Riverton's services. We'll help you get back in quickly.
        </p>
        <div className="flex-1 rounded-2xl overflow-hidden relative min-h-[180px] mb-6"
          style={{ background: 'linear-gradient(to bottom, #0f172a, #1e3a5f)' }}
        >
          <div className="absolute inset-0 flex items-end justify-center pb-0 opacity-40">
            <div className="flex items-end gap-1">
              {[40, 70, 55, 90, 65, 45, 80, 50, 60, 75, 45].map((h, i) => (
                <div key={i} className="bg-blue-300 rounded-t" style={{ width: 18, height: h }}></div>
              ))}
            </div>
          </div>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(26,39,68,0.8) 0%, transparent 60%)' }}></div>
        </div>
        <div className="flex items-center gap-2 text-gray-500 text-xs">
          <Shield size={12} />
          <span>Built for Riverton. Designed for you.</span>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between px-8 py-4 border-b border-gray-100">
          <span className="text-sm font-semibold text-gray-700">Riverton citizen portal</span>
          <a href="#" className="text-xs text-blue-500 hover:underline flex items-center gap-1">
            Help &amp; support <ArrowRight size={12} />
          </a>
        </div>

        <div className="flex-1 flex items-center justify-center px-8 py-10">
          <div className="w-full max-w-sm">
            {/* Key icon */}
            <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <Key size={26} className="text-gray-500" />
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">Forgot your password?</h1>
            <p className="text-gray-500 text-sm mb-8">
              No worries — enter your email address and we'll send you a link to reset your password.
            </p>

            <form className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Email address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    defaultValue="alex.morgan@email.com"
                    className="w-full border border-gray-200 rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                  />
                </div>
              </div>

              <button
                type="button"
                className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 text-sm"
              >
                <Send size={15} />
                Send Reset Link
              </button>
            </form>

            <p className="text-xs text-gray-400 mt-4 text-center">
              Can't find the email? Check your spam folder or wait a few minutes before trying again.
            </p>

            <div className="mt-6 text-center">
              <Link to="/login" className="inline-flex items-center gap-1 text-xs text-blue-500 hover:underline font-medium">
                <ArrowLeft size={13} />
                Back to Login
              </Link>
            </div>
          </div>
        </div>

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
