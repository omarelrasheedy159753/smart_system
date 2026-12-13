import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { Check, AlertCircle, Loader2 } from 'lucide-react'
import {
  getService,
  createService,
  updateService,
  CATEGORIES,
  PRICE_UNITS,
  AVAILABLE_DAYS,
} from '../api/servicesApi'

const EMPTY_FORM = {
  service_name: '',
  category: '',
  service_area: '',
  description: '',
  price: '',
  price_unit: 'trip',
  available_days: 'Monday – Friday',
  operating_hours: '08:00–18:00',
  is_active: true,
}

function formFromService(s) {
  return {
    service_name: s.service_name || '',
    category: s.category || '',
    service_area: s.service_area || '',
    description: s.description || '',
    price: String(s.price ?? ''),
    price_unit: s.price_unit || 'trip',
    available_days: s.available_days || 'Monday – Friday',
    operating_hours: s.operating_hours || '',
    is_active: s.is_active !== false,
  }
}

// Same rules as the backend, so most mistakes show before saving
function validate(form) {
  const errors = {}
  if (form.service_name.trim().length < 2) errors.service_name = 'Enter a service name (at least 2 characters).'
  if (!CATEGORIES.includes(form.category)) errors.category = 'Choose a category.'
  if (form.service_area.trim().length < 2) errors.service_area = 'Enter where you offer this service.'
  if (form.description.trim().length < 10) errors.description = 'Describe the service in at least 10 characters.'
  const price = Number(form.price)
  if (form.price.trim() === '' || !Number.isFinite(price)) errors.price = 'Enter a price, e.g. 12 or 12.50.'
  else if (price < 0) errors.price = 'Price cannot be negative.'
  if (form.available_days !== 'By appointment' && form.operating_hours.trim().length < 3) {
    errors.operating_hours = 'Enter your hours, e.g. 08:00–18:00.'
  }
  return errors
}

const inputBase = 'w-full px-3.5 py-2.5 border rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'

function FieldError({ message }) {
  return message ? <p className="text-[11px] text-rose-600 mt-1">{message}</p> : null
}

export default function AddService() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [form, setForm] = useState(EMPTY_FORM)
  const [initialForm, setInitialForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [showLeaveModal, setShowLeaveModal] = useState(false)

  // Edit mode: load the service into the form
  useEffect(() => {
    if (!isEdit) return undefined
    let cancelled = false
    getService(id)
      .then((service) => {
        if (cancelled) return
        const loaded = formFromService(service)
        setForm(loaded)
        setInitialForm(loaded)
      })
      .catch((err) => { if (!cancelled) setLoadError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id, isEdit])

  const dirty = JSON.stringify(form) !== JSON.stringify(initialForm)

  const setField = (field) => (e) => {
    const value = e.target.value
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((errs) => ({ ...errs, [field]: undefined }))
  }

  const handleCancelClick = () => {
    if (dirty) setShowLeaveModal(true)
    else navigate('/services/offered')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaveError('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return

    const payload = {
      ...form,
      service_name: form.service_name.trim(),
      service_area: form.service_area.trim(),
      description: form.description.trim(),
      operating_hours: form.operating_hours.trim(),
      price: Number(form.price),
    }

    setSaving(true)
    try {
      if (isEdit) await updateService(id, payload)
      else await createService(payload)
      navigate('/services/offered')
    } catch (err) {
      setSaveError(err.message)
      setSaving(false)
    }
  }

  const title = isEdit ? 'Edit service' : 'Add service'
  const byAppointment = form.available_days === 'By appointment'

  if (isEdit && (loading || loadError)) {
    return (
      <ProviderLayout title={title} breadcrumb="Services">
        <div className="max-w-7xl">
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading service...
            </div>
          ) : (
            <div className="bg-rose-50 border border-rose-200 rounded-lg p-4 text-xs text-rose-700 space-y-2" role="alert">
              <p>{loadError}</p>
              <Link to="/services/offered" className="font-semibold text-blue-600 hover:underline">Back to offered services</Link>
            </div>
          )}
        </div>
      </ProviderLayout>
    )
  }

  return (
    <ProviderLayout title={title} breadcrumb="Services">
      <form onSubmit={handleSubmit} noValidate className="space-y-6 max-w-7xl relative">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
            <p className="text-xs text-slate-500 mt-1">
              {isEdit
                ? 'Update the details citizens see for this service.'
                : 'Create a new service for citizens to discover and request.'}
            </p>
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
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs flex items-center gap-1.5"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create service'}
            </button>
          </div>
        </div>

        {saveError && (
          <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-700" role="alert">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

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
                  placeholder="e.g. Emergency leak repair"
                  value={form.service_name}
                  onChange={setField('service_name')}
                  maxLength={150}
                  className={`${inputBase} ${errors.service_name ? 'border-rose-300' : 'border-slate-200'}`}
                />
                <FieldError message={errors.service_name} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category *</label>
                  <select
                    value={form.category}
                    onChange={setField('category')}
                    className={`${inputBase} bg-white text-slate-700 ${errors.category ? 'border-rose-300' : 'border-slate-200'}`}
                  >
                    <option value="">Select category</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <FieldError message={errors.category} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Service area *</label>
                  <input
                    type="text"
                    placeholder="e.g. Cairo & Giza"
                    value={form.service_area}
                    onChange={setField('service_area')}
                    maxLength={150}
                    className={`${inputBase} ${errors.service_area ? 'border-rose-300' : 'border-slate-200'}`}
                  />
                  <FieldError message={errors.service_area} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description *</label>
                <textarea
                  rows="3"
                  placeholder="Describe your service, eligibility and what citizens can expect."
                  value={form.description}
                  onChange={setField('description')}
                  maxLength={2000}
                  className={`${inputBase} ${errors.description ? 'border-rose-300' : 'border-slate-200'}`}
                ></textarea>
                {errors.description
                  ? <FieldError message={errors.description} />
                  : <p className="text-[11px] text-slate-400 mt-1">Use a clear description to help citizens choose the right service.</p>}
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
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="0.00"
                    value={form.price}
                    onChange={setField('price')}
                    className={`${inputBase} font-medium ${errors.price ? 'border-rose-300' : 'border-slate-200'}`}
                  />
                  <FieldError message={errors.price} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Price unit *</label>
                  <select
                    value={form.price_unit}
                    onChange={setField('price_unit')}
                    className={`${inputBase} bg-white text-slate-700 border-slate-200`}
                  >
                    {PRICE_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Available days *</label>
                  <select
                    value={form.available_days}
                    onChange={setField('available_days')}
                    className={`${inputBase} bg-white text-slate-700 border-slate-200`}
                  >
                    {AVAILABLE_DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Operating hours {byAppointment ? '(optional)' : '*'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 08:00–18:00"
                    value={form.operating_hours}
                    onChange={setField('operating_hours')}
                    maxLength={50}
                    className={`${inputBase} font-medium ${errors.operating_hours ? 'border-rose-300' : 'border-slate-200'}`}
                  />
                  <FieldError message={errors.operating_hours} />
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

              {[
                { value: true, label: 'Active', text: 'Available for citizens to request.' },
                { value: false, label: 'Inactive', text: 'Hidden from citizens until you activate it.' },
              ].map((option) => {
                const selected = form.is_active === option.value
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, is_active: option.value }))}
                    aria-pressed={selected}
                    className={`w-full text-left p-3.5 rounded-xl border-2 text-xs transition-colors ${
                      selected ? 'border-blue-500 bg-blue-50/20' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className={`flex items-center justify-between font-bold mb-1 ${selected ? 'text-blue-700' : 'text-slate-700'}`}>
                      <span>{option.label}</span>
                      {selected && (
                        <span className="w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">{option.text}</p>
                  </button>
                )
              })}

              <p className="text-[11px] text-slate-400">
                You can change this at any time from Offered services.
              </p>
            </div>

            {/* Before you create guidance */}
            <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs space-y-4 text-xs">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{isEdit ? 'Before you save' : 'Before you create'}</h3>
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

              <div className="pt-2 text-[10px] text-slate-400">* Required fields</div>
            </div>
          </div>
        </div>

        {/* Leave Page Confirmation Modal */}
        {showLeaveModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-800/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 border border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">Leave this page?</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {isEdit
                  ? "Your changes haven't been saved. If you leave now, they will be lost."
                  : "Your service hasn't been created yet. If you leave now, any details you entered will be lost."}
              </p>
              <div className="flex items-center justify-end space-x-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
                >
                  Keep editing
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/services/offered')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
                >
                  Leave page
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </ProviderLayout>
  )
}
