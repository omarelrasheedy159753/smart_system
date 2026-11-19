import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { Check, AlertCircle } from 'lucide-react'

export default function AddService() {
  const navigate = useNavigate()
  const [showLeaveModal, setShowLeaveModal] = useState(false)

  // Form states
  const [serviceName, setServiceName] = useState('')
  const [category, setCategory] = useState('')
  const [serviceArea, setServiceArea] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('0.00')
  const [priceUnit, setPriceUnit] = useState('Per trip')
  const [availableDays, setAvailableDays] = useState('Monday – Friday')
  const [operatingHours, setOperatingHours] = useState('08:00 – 18:00')

  const handleCancelClick = () => {
    setShowLeaveModal(true)
  }

  const handleConfirmLeave = () => {
    setShowLeaveModal(false)
    navigate('/services/offered')
  }

  const handleKeepEditing = () => {
    setShowLeaveModal(false)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // simulate save
    navigate('/services/offered')
  }

  return (
    <ProviderLayout title="Add service" breadcrumb="Services">
      <div className="space-y-6 max-w-7xl relative">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Add service</h1>
            <p className="text-xs text-slate-500 mt-1">Create a new service for citizens to discover and request.</p>
          </div>
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={handleCancelClick}
              className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs"
            >
              Create service
            </button>
          </div>
        </div>

        {/* Form Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Form (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service details */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Service details</h3>
                <p className="text-xs text-slate-500 mt-0.5">Tell citizens what you offer and who it is for.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Service name *</label>
                <input
                  type="text"
                  placeholder="e.g. Accessible shuttle"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="">Select category</option>
                    <option value="accessibility">Accessibility</option>
                    <option value="local">Local Transport</option>
                    <option value="airport">Airport Transfer</option>
                    <option value="charter">Private Charter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Service area *</label>
                  <input
                    type="text"
                    placeholder="e.g. Harbor City"
                    value={serviceArea}
                    onChange={(e) => setServiceArea(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description *</label>
                <textarea
                  rows="3"
                  placeholder="Describe your service, eligibility and what citizens can expect."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                ></textarea>
                <p className="text-[11px] text-slate-400 mt-1">Use a clear description to help citizens choose the right service.</p>
              </div>
            </div>

            {/* Pricing & availability */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Pricing & availability</h3>
                <p className="text-xs text-slate-500 mt-0.5">Set a starting price and your regular operating hours.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Starting price ($) *</label>
                  <input
                    type="text"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Price unit *</label>
                  <select
                    value={priceUnit}
                    onChange={(e) => setPriceUnit(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option>Per trip</option>
                    <option>Per hour</option>
                    <option>Per seat</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Available days *</label>
                  <select
                    value={availableDays}
                    onChange={(e) => setAvailableDays(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option>Monday – Friday</option>
                    <option>Monday – Saturday</option>
                    <option>Daily</option>
                    <option>Weekends only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Operating hours *</label>
                  <input
                    type="text"
                    value={operatingHours}
                    onChange={(e) => setOperatingHours(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar (1 Col) */}
          <div className="space-y-6">
            {/* Service status */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Service status</h3>
                <p className="text-xs text-slate-500 mt-0.5">Choose how your service appears to citizens.</p>
              </div>

              <div className="p-3.5 rounded-xl border-2 border-blue-500 bg-blue-50/20 text-xs">
                <div className="flex items-center justify-between text-blue-700 font-bold mb-1">
                  <span>Active</span>
                  <div className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  Available for citizens to request once created.
                </p>
              </div>

              <p className="text-[11px] text-slate-400">
                You can deactivate a service at any time from Offered services.
              </p>
            </div>

            {/* Before you create guidance */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4 text-xs">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Before you create</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">A few details make a better service listing.</p>
              </div>

              <div className="space-y-3 text-slate-700">
                <div>
                  <div className="font-bold text-slate-900 text-xs">01 Use a clear service name</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Help citizens understand the service at a glance.</p>
                </div>

                <div>
                  <div className="font-bold text-slate-900 text-xs">02 Explain who it is for</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Include eligibility and accessibility details.</p>
                </div>

                <div>
                  <div className="font-bold text-slate-900 text-xs">03 Keep availability up to date</div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Make sure your team can cover the hours you list.</p>
                </div>
              </div>

              <div className="pt-2 text-[10px] text-slate-400">
                * Required fields
              </div>
            </div>
          </div>
        </div>

        {/* Leave Page Confirmation Modal */}
        {showLeaveModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-800/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">Leave this page?</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your service hasn't been created yet. If you leave now, any details you entered will be lost.
              </p>

              <div className="flex items-center justify-end space-x-2.5 pt-3">
                <button
                  type="button"
                  onClick={handleKeepEditing}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
                >
                  Keep editing
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLeave}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
                >
                  Leave page
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProviderLayout>
  )
}

