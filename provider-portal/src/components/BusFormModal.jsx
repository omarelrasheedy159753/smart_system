import React, { useState } from 'react'
import { X, AlertCircle, Loader2, Trash2 } from 'lucide-react'
import { createBus, updateBus, deleteBus } from '../api/busesApi'

const inputBase = 'w-full px-3.5 py-2.5 border rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'

// Add a bus (bus = null) or edit / remove one
export default function BusFormModal({ bus, depots = [], onClose, onSaved, onDeleted }) {
  const isEdit = Boolean(bus)
  const [plate, setPlate] = useState(bus?.license_plate || '')
  const [capacity, setCapacity] = useState(bus?.capacity ? String(bus.capacity) : '')
  const [status, setStatus] = useState(bus?.status || 'available')
  const openDepots = depots.filter((d) => d.is_active || d.depot_id === bus?.home_depot?.depot_id)
  const [depotId, setDepotId] = useState(() => {
    if (bus?.home_depot) return String(bus.home_depot.depot_id)
    return !bus && openDepots.length === 1 ? String(openDepots[0].depot_id) : ''
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const statusOptions = isEdit
    ? [['available', 'Available'], ['maintenance', 'Maintenance'], ['retired', 'Retired']]
    : [['available', 'Available'], ['maintenance', 'Maintenance']]

  function validate() {
    const found = {}
    if (plate.trim().length < 2) found.plate = 'Enter the license plate (at least 2 characters).'
    const seats = Number(capacity)
    if (!Number.isInteger(seats) || seats < 1 || seats > 200) found.capacity = 'Enter seats from 1 to 200.'
    return found
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) return

    const payload = {
      license_plate: plate.trim(),
      capacity: Number(capacity),
      status,
      home_depot_id: depotId ? Number(depotId) : null,
    }
    setSaving(true)
    try {
      const saved = isEdit ? await updateBus(bus.bus_id, payload) : await createBus(payload)
      onSaved(saved)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  async function handleDelete() {
    setError('')
    setSaving(true)
    try {
      await deleteBus(bus.bus_id)
      onDeleted(bus.bus_id)
    } catch (err) {
      setError(err.message)
      setSaving(false)
      setConfirmDelete(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-800/50 backdrop-blur-xs p-4" role="dialog" aria-modal="true" aria-labelledby="bus-form-title">
      <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 id="bus-form-title" className="text-lg font-bold text-slate-900 tracking-tight">
              {isEdit ? `Edit ${bus.code}` : 'Add bus'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit ? 'Update the vehicle record.' : 'Register a new vehicle in your fleet.'}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded hover:bg-slate-100 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-700" role="alert">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">License plate *</label>
          <input
            type="text"
            value={plate}
            onChange={(e) => { setPlate(e.target.value); setErrors((x) => ({ ...x, plate: undefined })) }}
            placeholder="e.g. NC 104 BUS"
            maxLength={30}
            autoFocus
            className={`${inputBase} ${errors.plate ? 'border-rose-300' : 'border-slate-200'}`}
          />
          {errors.plate && <p className="text-[11px] text-rose-600 mt-1">{errors.plate}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Seats *</label>
            <input
              type="number"
              min="1"
              max="200"
              value={capacity}
              onChange={(e) => { setCapacity(e.target.value); setErrors((x) => ({ ...x, capacity: undefined })) }}
              placeholder="e.g. 40"
              className={`${inputBase} ${errors.capacity ? 'border-rose-300' : 'border-slate-200'}`}
            />
            {errors.capacity && <p className="text-[11px] text-rose-600 mt-1">{errors.capacity}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Status *</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`${inputBase} bg-white border-slate-200 text-slate-700`}
            >
              {statusOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Home depot</label>
          <select
            value={depotId}
            onChange={(e) => setDepotId(e.target.value)}
            className={`${inputBase} bg-white border-slate-200 text-slate-700`}
          >
            <option value="">Not set</option>
            {openDepots.map((d) => (
              <option key={d.depot_id} value={d.depot_id}>
                {d.depot_name}{d.capacity ? ` (${d.bus_count}/${d.capacity})` : ''}{d.is_active ? '' : ' — closed'}
              </option>
            ))}
          </select>
          {depots.length === 0 && (
            <p className="text-[11px] text-slate-400 mt-1">Add a depot first to choose where this bus parks.</p>
          )}
        </div>

        <p className="text-[11px] text-slate-400">
          "On route" and "Delayed" are shown automatically while the bus is on a trip.
        </p>

        <div className="flex items-center justify-between pt-2">
          {isEdit ? (
            confirmDelete ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-600">Remove this bus?</span>
                <button type="button" onClick={handleDelete} disabled={saving} className="font-semibold text-rose-600 hover:text-rose-700">Yes, remove</button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="text-slate-500 hover:text-slate-700">No</button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-rose-600">
                <Trash2 className="w-3.5 h-3.5" /> Remove bus
              </button>
            )
          ) : <span />}

          <div className="flex items-center space-x-2.5">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isEdit ? 'Save changes' : 'Add bus'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
