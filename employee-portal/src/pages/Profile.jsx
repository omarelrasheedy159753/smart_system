import React from 'react'
import { useNavigate } from 'react-router-dom'
import EmployeeLayout from '../layouts/EmployeeLayout'
import { 
  User, 
  Mail, 
  Briefcase, 
  ShieldCheck, 
  LogOut,
  Building2
} from 'lucide-react'

export default function Profile() {
  const navigate = useNavigate()

  return (
    <EmployeeLayout breadcrumb="WORKSPACE / PROFILE">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My profile</h1>
          <p className="text-xs text-slate-500 mt-1">
            Your personal details and workspace account.
          </p>
        </div>

        {/* Top Profile Banner */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Jordan Lee</h2>
            <p className="text-xs text-slate-500 mt-1">Product designer · Design team</p>
          </div>

          <div>
            <span className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-blue-600 bg-blue-50 border border-blue-200 uppercase tracking-wider">
              Employee · EMP-0248
            </span>
          </div>
        </div>

        {/* 2-Column Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Personal information (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">Personal information</h3>
              <p className="text-xs text-slate-400 mt-0.5">Your details are managed by your organization.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Full name
                </span>
                <p className="font-semibold text-slate-900 text-sm">Jordan Lee</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Work email
                </span>
                <p className="font-semibold text-slate-900 text-sm">jordan.lee@company.com</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Department
                </span>
                <p className="font-semibold text-slate-900 text-sm">Product & Design</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Role
                </span>
                <p className="font-semibold text-slate-900 text-sm">Product designer</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Employee ID
                </span>
                <p className="font-semibold text-slate-900 text-sm">EMP-0248</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Manager
                </span>
                <p className="font-semibold text-slate-900 text-sm">Alex Morgan</p>
              </div>
            </div>
          </div>

          {/* Right: Workspace account (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900">Workspace account</h3>
            </div>

            <div className="space-y-5 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Account status
                </span>
                <span className="font-semibold text-emerald-600 text-sm">Active employee</span>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Access
                </span>
                <p className="font-semibold text-slate-900 text-sm">Employee workspace</p>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Need to update your details?
                </span>
                <p className="text-slate-500 leading-relaxed text-xs">
                  Contact your administrator to request changes to your account information.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Log out Card */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
          <div>
            <h3 className="text-base font-bold text-slate-900">Ready to call it a day?</h3>
            <p className="text-xs text-slate-500 mt-1">Log out of your employee workspace on this device.</p>
          </div>

          <div>
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold rounded-lg text-xs transition-colors cursor-pointer"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </EmployeeLayout>
  )
}
