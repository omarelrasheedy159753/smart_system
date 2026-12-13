import React, { useState } from 'react'
import { X, AlertCircle, Loader2, Trash2 } from 'lucide-react'
import RouteMap from './RouteMap'
import { saveDepot, deleteDepot } from '../api/depotsApi'

const inputBase = 'w-full px-3.5 py-2.5 border rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'

// Add a depot (depot = null) or edit / remove one. Click the map to place it.
export default function DepotFormModal({ depot, onClose, onSaved, onDeleted }) {
  const isEdit = Boolean(depot)
  const [name, setName] = useState(depot?.depot_name || '')
  const [address, setAddress] = useState(depot?.address || '')
  const [capacity, setCapacity] = useState(depot?.capacity ? String(depot.capacity) : '')
  const [isActive, setIsActive] = useState(depot?.is_active !== false)
  const [position, setPosition] = useState(depot ? { lat: depot.lat, lng: depot.lng } : null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) return setError('Enter a depot name (at least 2 characters).')
    if (!position) return setError('Click the map to place the depot.')
    if (capacity !== '' && (!Number.isInteger(Number(capacity)) || Number(capacity) < 1)) {
      return setError('Capacity must be a whole number of buses.')
    }
    setSaving(true)
    try {
      const saved = await saveDepot(depot?.depot_id, {
        depot_name: name.trim(),
        address: address.trim(),
        lat: position.lat,
        lng: position.lng,
        capacity: capacity === '' ? null : Number(capacity),
        is_active: isActive,
      })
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
      await deleteDepot(depot.depot_id)
      onDeleted(depot.depot_id)
    } catch (err) {
      setError(err.message)
      setSaving(false)
      setConfirmDelete(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-800/50 backdrop-blur-xs p-4" role="dialog" aria-modal="true" aria-labelledby="depot-form-title">
      <form onSubmit={handleSubmit} noValidate className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 border border-slate-100 max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div>
            <h3 id="depot-form-title" className="text-lg font-bold text-slate-900 tracking-tight">
              {isEdit ? `Edit ${depot.depot_name}` : 'Add depot'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Where your buses park when they are not in service.</p>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Depot name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={150} autoFocus placeholder="e.g. Capital Depot" className={`${inputBase} border-slate-200`} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Capacity (buses)</label>
            <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="Optional" className={`${inputBase} border-slate-200`} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Address</label>
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} maxLength={255} placeholder="Optional, e.g. R2 district, New Capital" className={`${inputBase} border-slate-200`} />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location *</label>
          <RouteMap
            stops={position ? [{ name: name || 'Depot', ...position }] : []}
            editable
            onAddStop={setPosition}
            onMoveStop={(_, pos) => setPosition(pos)}
            fitKey={isEdit ? `depot-${depot.depot_id}` : 'new-depot'}
            height={260}
            color="#0F766E"
            hint="Click the map to place the depot · drag to move it"
          />
          {position && <p className="text-[11px] text-slate-400 mt-1">{position.lat.toFixed(5)}, {position.lng.toFixed(5)}</p>}
        </div>

        {isEdit && (
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded border-slate-300" />
            Depot is open
          </label>
        )}

        <div className="flex items-center justify-between pt-2">
          {isEdit ? (
            confirmDelete ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-600">Remove this depot?</span>
                <button type="button" onClick={handleDelete} disabled={saving} className="font-semibold text-rose-600 hover:text-rose-700">Yes, remove</button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="text-slate-500 hover:text-slate-700">No</button>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-rose-600">
                <Trash2 className="w-3.5 h-3.5" /> Remove depot
              </button>
            )
          ) : <span />}
          <div className="flex items-center space-x-2.5">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isEdit ? 'Save changes' : 'Add depot'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
