import React from 'react'
import ProviderLayout from '../layouts/ProviderLayout'
import { Check, Bus, Upload, MapPin } from 'lucide-react'

export default function Settings() {
  return (
    <ProviderLayout title="Provider profile" breadcrumb="Settings">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Provider profile</h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage your public company information and workspace preferences.
            </p>
          </div>
          <div className="flex items-center space-x-2.5">
            <button className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors shadow-2xs">
              Cancel
            </button>
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-2xs">
              <Check className="w-3.5 h-3.5" />
              <span>Save changes</span>
            </button>
          </div>
        </div>

        {/* Tab */}
        <div className="border-b border-slate-200 pb-2.5 text-xs font-medium text-blue-600 flex space-x-4">
          <span className="border-b-2 border-blue-600 pb-2.5 font-bold cursor-pointer">Company details</span>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Main (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Company information */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-5">
              <h3 className="text-sm font-bold text-slate-900">Company information</h3>

              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-[#13223f] text-white rounded-xl flex items-center justify-center">
                  <Bus className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <div className="flex items-center space-x-2.5">
                    <button className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center space-x-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Change logo</span>
                    </button>
                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-semibold rounded">
                      Verified provider
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">SVG, PNG or JPG · Maximum 2 MB</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Company name</label>
                  <input
                    type="text"
                    defaultValue="Harbor Transit Co."
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Provider category</label>
                  <input
                    type="text"
                    defaultValue="Bus & community transport"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Registration number</label>
                  <input
                    type="text"
                    defaultValue="HT-2018-0042"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Website</label>
                  <input
                    type="text"
                    defaultValue="www.harbortransit.co"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">About your company</label>
                <textarea
                  rows="3"
                  defaultValue="Accessible, reliable transport for the Harbor community. Connecting residents to the places that matter since 2018."
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 leading-relaxed"
                ></textarea>
              </div>
            </div>

            {/* Contact information */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Contact information</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Business email</label>
                  <input
                    type="email"
                    defaultValue="operations@harbortransit.co"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Phone number</label>
                  <input
                    type="text"
                    defaultValue="+1 415 555 0100"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business address</label>
                <input
                  type="text"
                  defaultValue="120 Harbor Avenue, Harbor City, CA 94105"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          </div>

          {/* Right Sidebar (1 col) */}
          <div className="space-y-6">
            {/* Service area */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Service area</h3>
                <button className="text-xs text-blue-600 font-semibold hover:underline">Edit area</button>
              </div>

              <div className="h-36 rounded-lg border border-slate-200 map-grid relative overflow-hidden flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <path d="M 50 100 L 150 100 L 150 40 L 220 40" fill="none" stroke="#2563eb" strokeWidth="3" />
                </svg>
                <div className="absolute left-[45px] top-[90px] w-4 h-4 bg-blue-600 rounded-full border border-white"></div>
                <div className="absolute left-[142px] top-[32px] w-4 h-4 bg-emerald-600 rounded-full border border-white"></div>
                <div className="absolute bottom-2 left-2 bg-white/90 px-1.5 py-0.5 rounded text-[9px] font-medium text-slate-600 shadow-2xs">
                  500 m
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-900">Harbor City & surrounding districts</h4>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  North Harbor, Central District, Riverside and Westside · 25 km service radius
                </p>
              </div>
            </div>

            {/* Workspace settings */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4 text-xs">
              <h3 className="text-sm font-bold text-slate-900">Workspace settings</h3>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Time zone</span>
                <p className="font-semibold text-slate-800 mt-0.5">Pacific Time (GMT-8)</p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Business hours</span>
                <p className="font-semibold text-slate-800 mt-0.5">Monday–Saturday · 06:00–22:00</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-slate-600 font-medium">Email notifications</span>
                <span className="text-emerald-600 font-bold text-[11px]">Enabled</span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-600 font-medium">Accept new requests</span>
                <span className="text-emerald-600 font-bold text-[11px]">Enabled</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

