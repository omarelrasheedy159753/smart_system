import React from 'react'
import { Link } from 'react-router-dom'
import ProviderLayout from '../layouts/ProviderLayout'
import { 
  Users, 
  UserCheck, 
  Bus, 
  CheckSquare, 
  Download, 
  Plus, 
  Search, 
  ChevronDown 
} from 'lucide-react'

export default function EmployeeDirectory() {
  const employees = [
    { id: 'EMP-012', name: 'Daniel Brooks', email: 'daniel.brooks@harbortransit.co', role: 'Bus driver', assignment: 'Route R-12', phone: '+1 415 555 0142', status: 'On duty', initials: 'DB' },
    { id: 'EMP-015', name: 'Priya Shah', email: 'priya.shah@harbortransit.co', role: 'Dispatcher', assignment: 'Control center', phone: '+1 415 555 0143', status: 'On duty', initials: 'PS' },
    { id: 'EMP-018', name: 'Marcus Reed', email: 'marcus.reed@harbortransit.co', role: 'Bus driver', assignment: 'Route R-08', phone: '+1 415 555 0144', status: 'On duty', initials: 'MR' },
    { id: 'EMP-021', name: 'Sophie Turner', email: 'sophie.turner@harbortransit.co', role: 'Fleet technician', assignment: 'Harbor depot', phone: '+1 415 555 0145', status: 'On duty', initials: 'ST' },
    { id: 'EMP-024', name: 'Luis Santos', email: 'luis.santos@harbortransit.co', role: 'Bus driver', assignment: 'Route R-21', phone: '+1 415 555 0146', status: 'On duty', initials: 'LS' },
    { id: 'EMP-027', name: 'Emma Wilson', email: 'emma.wilson@harbortransit.co', role: 'Service coordinator', assignment: 'Operations', phone: '+1 415 555 0147', status: 'On duty', initials: 'EW' },
  ]

  return (
    <ProviderLayout title="Directory" breadcrumb="Employees">
      <div className="space-y-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Employee directory</h1>
            <p className="text-xs text-slate-500 mt-1">Your people, their roles and how to reach them.</p>
          </div>
          <div className="flex items-center space-x-2.5">
            <button className="flex items-center space-x-1.5 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs">
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export directory</span>
            </button>
            <button className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs">
              <Plus className="w-3.5 h-3.5" />
              <span>Add employee</span>
            </button>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Total employees</span>
              <Users className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">32</div>
            <div className="text-[11px] text-blue-600 mt-1 font-medium">4 new this quarter</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">On duty today</span>
              <UserCheck className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">26</div>
            <div className="text-[11px] text-slate-500 mt-1">Across fleet and operations</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Drivers</span>
              <Bus className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">24</div>
            <div className="text-[11px] text-emerald-600 mt-1 font-medium">All licenses up to date</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
              <span className="font-medium">Open team tasks</span>
              <CheckSquare className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900">18</div>
            <div className="text-[11px] text-amber-600 mt-1 font-medium">5 due today</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name, role or contact"
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center space-x-2">
            <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>All roles</option>
              <option>Bus driver</option>
              <option>Dispatcher</option>
              <option>Fleet technician</option>
              <option>Service coordinator</option>
            </select>

            <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>All statuses</option>
              <option>On duty</option>
              <option>Off duty</option>
            </select>

            <select className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700">
              <option>All teams</option>
              <option>Operations</option>
              <option>Fleet</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">All employees</h2>
            <span className="text-xs font-semibold text-blue-600">32 team members</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="py-3 px-4 font-semibold">Employee</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Assignment</th>
                  <th className="py-3 px-4 font-semibold">Contact</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {employees.map((emp, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                          {emp.initials}
                        </div>
                        <div>
                          <Link to="/employees/EMP-012" className="font-bold text-slate-900 hover:text-blue-600">
                            {emp.name}
                          </Link>
                          <div className="text-[11px] text-slate-400">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-800 font-medium">{emp.role}</td>
                    <td className="py-3 px-4 text-slate-600">{emp.assignment}</td>
                    <td className="py-3 px-4 text-slate-500">{emp.phone}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 text-[10px] font-semibold rounded bg-emerald-50 text-emerald-600">
                        {emp.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <Link to="/employees/EMP-012" className="text-slate-600 hover:text-blue-600 text-xs font-semibold">
                        View details →
                      </Link>
                      <button className="text-slate-400 hover:text-rose-600 text-xs">
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div>Showing 1-6 of 32 records</div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <span>8 per page</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
              <div className="flex items-center space-x-1">
                <button className="px-2.5 py-1 border border-slate-200 rounded text-slate-600 hover:bg-slate-50 font-medium">
                  Previous
                </button>
                <button className="px-2.5 py-1 border border-slate-200 rounded text-slate-600 hover:bg-slate-50 font-medium">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}

