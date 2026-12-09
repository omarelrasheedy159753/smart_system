import React, { useEffect, useState } from 'react'
import ProviderLayout from '../layouts/ProviderLayout'
import BusFormModal from '../components/BusFormModal'
import DepotFormModal from '../components/DepotFormModal'
import RouteMap from '../components/RouteMap'
import { getBuses, BUS_STATUS_LABELS } from '../api/busesApi'
import { getDepots } from '../api/depotsApi'
import {
  Bus,
  Route as RouteIcon,
  CheckCircle2,
  Wrench,
  Download,
  Plus,
  Search,
  Loader2,
  Warehouse,
} from 'lucide-react'

const PAGE_SIZE = 8

const STATUS_STYLES = {
  on_route: 'bg-emerald-50 text-emerald-600',
  delayed: 'bg-amber-50 text-amber-600',
  available: 'bg-sky-50 text-sky-600',
  maintenance: 'bg-orange-50 text-orange-600',
  retired: 'bg-slate-100 text-slate-500',
}

// Export the fleet register as a CSV file
function exportCsv(buses) {
  const rows = [
    ['Bus ID', 'License plate', 'Seats', 'Home depot', 'Route now', 'Status'],
    ...buses.map((b) => [b.code, b.license_plate, b.capacity ?? '', b.home_depot?.depot_name || '', b.current_route?.route_name || '', BUS_STATUS_LABELS[b.display_status]]),
  ]
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `fleet-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function StatCard({ label, value, icon: Icon, note, noteClass = 'text-slate-500' }) {
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
      <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
        <span className="font-medium">{label}</span>
        <Icon className="w-4 h-4 text-blue-500" />
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className={`text-[11px] mt-1 font-medium ${noteClass}`}>{note}</div>
    </div>
  )
}

export default function ManageBuses() {
  const [buses, setBuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [routeFilter, setRouteFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null) // null | { bus: null } (add) | { bus } (edit)
  const [depotModal, setDepotModal] = useState(null) // null | { depot: null } | { depot }
  const [depots, setDepots] = useState([])
  const [notice, setNotice] = useState('')

  async function load() {
    try {
      const [data, depotList] = await Promise.all([getBuses(), getDepots()])
      setBuses(data.buses)
      setDepots(depotList)
      setLoadError('')
    } catch (err) {
      setLoadError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    Promise.all([getBuses(), getDepots()])
      .then(([data, depotList]) => {
        if (cancelled) return
        setBuses(data.buses)
        setDepots(depotList)
      })
      .catch((err) => { if (!cancelled) setLoadError(err.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  // Where most available buses are waiting, for the "Available" card
  const availableDepots = [...new Set(
    buses.filter((b) => b.display_status === 'available' && b.home_depot).map((b) => b.home_depot.depot_name)
  )]

  // Cards (retired buses are not counted as part of the fleet)
  const active = buses.filter((b) => b.status !== 'retired')
  const onRoute = active.filter((b) => b.display_status === 'on_route' || b.display_status === 'delayed')
  const available = active.filter((b) => b.display_status === 'available')
  const maintenance = active.filter((b) => b.display_status === 'maintenance')
  const activeRoutes = new Set(onRoute.map((b) => b.current_route?.route_id)).size

  const routeOptions = [...new Map(
    buses.filter((b) => b.current_route).map((b) => [b.current_route.route_id, b.current_route.route_name])
  )]

  const query = search.trim().toLowerCase()
  const filtered = buses.filter((b) => {
    if (statusFilter !== 'all' && b.display_status !== statusFilter) return false
    if (routeFilter === 'none' && b.current_route) return false
    if (routeFilter !== 'all' && routeFilter !== 'none' && String(b.current_route?.route_id) !== routeFilter) return false
    if (!query) return true
    return [b.code, b.license_plate, b.current_route?.route_name].some((v) => v && v.toLowerCase().includes(query))
  })

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  function handleSaved(saved) {
    setModal(null)
    setNotice(`${saved.code} saved.`)
    load()
  }

  function handleDeleted() {
    setModal(null)
    setNotice('Bus removed.')
    load()
  }

  return (
    <ProviderLayout title="Manage buses" breadcrumb="Transportation">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Manage buses</h1>
            <p className="text-xs text-slate-500 mt-1">Manage fleet availability and vehicle records.</p>
          </div>
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={() => exportCsv(filtered)}
              disabled={!filtered.length}
              className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export fleet</span>
            </button>
            <button
              type="button"
              onClick={() => { setNotice(''); setModal({ bus: null }) }}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add bus</span>
            </button>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total vehicles" value={active.length} icon={Bus} note="Registered in your fleet" noteClass="text-blue-600" />
          <StatCard
            label="On route"
            value={onRoute.length}
            icon={RouteIcon}
            note={onRoute.length ? `Across ${activeRoutes} route${activeRoutes === 1 ? '' : 's'}` : 'No trips running now'}
          />
          <StatCard
            label="Available"
            value={available.length}
            icon={CheckCircle2}
            note={availableDepots.length ? `Ready at ${availableDepots.slice(0, 2).join(', ')}` : 'Ready for trips'}
          />
          <StatCard
            label="In maintenance"
            value={maintenance.length}
            icon={Wrench}
            note={maintenance.length ? maintenance.map((b) => b.code).slice(0, 3).join(', ') : 'All vehicles in service'}
            noteClass={maintenance.length ? 'text-amber-600' : 'text-slate-500'}
          />
        </div>

        {notice && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-700" role="status">{notice}</div>
        )}
        {loadError && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-700" role="alert">
            Could not load your buses: {loadError}
          </div>
        )}

        {/* Depots */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Warehouse className="w-4 h-4 text-teal-600" /> Depots
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">Where your buses park when they are not in service.</p>
            </div>
            <button
              type="button"
              onClick={() => { setNotice(''); setDepotModal({ depot: null }) }}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add depot</span>
            </button>
          </div>

          {!loading && depots.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 rounded-lg p-3">
              No depots yet. Add one so each bus has a home where it parks between shifts.
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              <div className="lg:col-span-2 space-y-2">
                {depots.map((d) => (
                  <button
                    key={d.depot_id}
                    type="button"
                    onClick={() => { setNotice(''); setDepotModal({ depot: d }) }}
                    className={`w-full text-left p-3 rounded-lg border hover:border-slate-300 ${d.is_active ? 'border-slate-200' : 'border-slate-100 opacity-60'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{d.depot_name}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-semibold rounded ${d.is_active ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-500'}`}>
                        {d.is_active ? 'Open' : 'Closed'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">{d.address || `${d.lat.toFixed(4)}, ${d.lng.toFixed(4)}`}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {d.bus_count} bus{d.bus_count === 1 ? '' : 'es'}{d.capacity ? ` of ${d.capacity}` : ''}
                    </div>
                  </button>
                ))}
              </div>
              {!depotModal && (
                <div className="lg:col-span-3">
                  <RouteMap
                    extraMarkers={depots.map((d) => ({
                      key: `depot-${d.depot_id}`,
                      lat: d.lat,
                      lng: d.lng,
                      label: `${d.depot_name} · ${d.bus_count} bus${d.bus_count === 1 ? '' : 'es'}`,
                      color: d.is_active ? '#0F766E' : '#94A3B8',
                    }))}
                    fitKey={depots.map((d) => `${d.depot_id}:${d.lat}:${d.lng}`).join('|')}
                    height={220}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search bus ID, plate or route"
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={routeFilter}
              onChange={(e) => { setRouteFilter(e.target.value); setPage(1) }}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700"
            >
              <option value="all">All routes</option>
              <option value="none">Not on a route</option>
              {routeOptions.map(([id, name]) => <option key={id} value={String(id)}>{name}</option>)}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700"
            >
              <option value="all">All statuses</option>
              {Object.entries(BUS_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Fleet register</h2>
            <span className="text-xs font-semibold text-blue-600">
              {filtered.length} vehicle{filtered.length === 1 ? '' : 's'}
            </span>
          </div>

          {loading ? (
            <div className="p-6 flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading buses...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Bus className="w-8 h-8 text-slate-300 mx-auto" />
              {buses.length === 0 ? (
                <>
                  <p className="text-sm font-semibold text-slate-800">No buses yet</p>
                  <p className="text-xs text-slate-500">Add your first bus to start assigning it to routes.</p>
                  <button type="button" onClick={() => setModal({ bus: null })} className="text-xs font-semibold text-blue-600 hover:underline">
                    Add bus
                  </button>
                </>
              ) : (
                <p className="text-xs text-slate-500">No buses match your filters.</p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold">
                    <th className="py-3 px-4 font-semibold">Bus ID</th>
                    <th className="py-3 px-4 font-semibold">License plate</th>
                    <th className="py-3 px-4 font-semibold">Capacity</th>
                    <th className="py-3 px-4 font-semibold">Home depot</th>
                    <th className="py-3 px-4 font-semibold">Route now</th>
                    <th className="py-3 px-4 font-semibold">Upcoming trips</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {pageRows.map((bus) => (
                    <tr key={bus.bus_id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">{bus.code}</td>
                      <td className="py-3 px-4 text-slate-600">{bus.license_plate}</td>
                      <td className="py-3 px-4 text-slate-500">{bus.capacity ? `${bus.capacity} seats` : '—'}</td>
                      <td className="py-3 px-4 text-slate-600">{bus.home_depot?.depot_name || <span className="text-slate-400">Not set</span>}</td>
                      <td className="py-3 px-4 text-slate-600">{bus.current_route?.route_name || 'Not on a route'}</td>
                      <td className="py-3 px-4 text-slate-500">{bus.upcoming_trips}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 text-[10px] font-semibold rounded ${STATUS_STYLES[bus.display_status]}`}>
                          {BUS_STATUS_LABELS[bus.display_status]}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => { setNotice(''); setModal({ bus }) }}
                          className="text-slate-500 hover:text-blue-600 text-xs font-semibold"
                        >
                          Edit →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && filtered.length > 0 && (
            <div className="p-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <div>
                Showing {(currentPage - 1) * PAGE_SIZE + 1}-{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} records
              </div>
              <div className="flex items-center space-x-1">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  className="px-2.5 py-1 border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-40 font-medium"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage === pageCount}
                  onClick={() => setPage(currentPage + 1)}
                  className="px-2.5 py-1 border border-slate-200 rounded text-slate-600 hover:bg-slate-50 disabled:opacity-40 font-medium"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {modal && (
        <BusFormModal
          bus={modal.bus}
          depots={depots}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
        />
      )}

      {depotModal && (
        <DepotFormModal
          depot={depotModal.depot}
          onClose={() => setDepotModal(null)}
          onSaved={(saved) => { setDepotModal(null); setNotice(`${saved.depot_name} saved.`); load() }}
          onDeleted={() => { setDepotModal(null); setNotice('Depot removed.'); load() }}
        />
      )}
    </ProviderLayout>
  )
}
