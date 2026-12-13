import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, MessageSquare, Pin, Plus, Search, Trash2, X } from 'lucide-react'
import ProviderLayout from '../layouts/ProviderLayout'
import { getAnnouncements, createAnnouncement, pinAnnouncement, deleteAnnouncement } from '../api/teamApi'
import { useEmployees } from '../hooks/useEmployees'
import { employeeInitials, DUTY_STATUSES } from '../utils/employeeFormat'
import DirectChat from '../components/DirectChat'
import { directChatApi, getDirectChats, openDirectChat } from '../api/directChatApi'

const TZ = 'Africa/Cairo'
const shortDate = (v) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(v))

function AnnouncementForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({ title: '', body: '', pinned: false })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    try { onCreated(await createAnnouncement(form)) } catch (err) { setError(err.message); setSaving(false) }
  }
  return (
    <form onSubmit={submit} className="border border-slate-200 rounded-xl p-4 space-y-2">
      <input autoFocus required minLength={2} maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs" />
      <textarea required minLength={5} maxLength={4000} rows={3} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Announcement for the whole team" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs" />
      <label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} /> Pin to top</label>
      {error && <p className="text-[11px] text-rose-600">{error}</p>}
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="text-xs text-slate-500 px-2">Cancel</button>
        <button disabled={saving} className="text-xs font-semibold bg-blue-600 text-white rounded-lg px-3 py-1.5 disabled:opacity-60">Post</button>
      </div>
    </form>
  )
}

export default function TeamCommunication() {
  const { employees, counts, loading: employeesLoading, error: employeesError } = useEmployees()
  const [announcements, setAnnouncements] = useState(null)
  const [error, setError] = useState('')
  const [employeeSearch, setEmployeeSearch] = useState('')
  const [addingAnnouncement, setAddingAnnouncement] = useState(false)
  const [directChat, setDirectChat] = useState(null)
  const [directChats, setDirectChats] = useState([])
  const [openingEmployee, setOpeningEmployee] = useState(null)

  const loadDirectChats = useCallback(async () => {
    try {
      const list = await getDirectChats()
      setDirectChats(list)
      setDirectChat((current) => current ?? list[0] ?? null)
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    const initial = setTimeout(loadDirectChats, 0)
    const timer = setInterval(() => { if (document.visibilityState === 'visible') loadDirectChats() }, 5000)
    window.addEventListener('focus', loadDirectChats)
    return () => { clearTimeout(initial); clearInterval(timer); window.removeEventListener('focus', loadDirectChats) }
  }, [loadDirectChats])

  useEffect(() => {
    getAnnouncements().then(setAnnouncements).catch((err) => setError(err.message))
  }, [])

  async function selectEmployee(employeeId) {
    if (openingEmployee !== null) return
    setOpeningEmployee(employeeId)
    setError('')
    try {
      setDirectChat(await openDirectChat(employeeId))
      await loadDirectChats()
    } catch (err) {
      setError(err.message)
    } finally {
      setOpeningEmployee(null)
    }
  }

  async function togglePin(a) {
    try {
      const saved = await pinAnnouncement(a.announcement_id, !a.pinned)
      setAnnouncements((list) => list.map((x) => (x.announcement_id === saved.announcement_id ? saved : x)).sort((x, y) => (y.pinned - x.pinned) || (new Date(y.created_at) - new Date(x.created_at))))
    } catch (err) { setError(err.message) }
  }

  async function removeAnnouncement(a) {
    if (!window.confirm(`Delete the announcement "${a.title}"?`)) return
    try { await deleteAnnouncement(a.announcement_id); setAnnouncements((list) => list.filter((x) => x.announcement_id !== a.announcement_id)) } catch (err) { setError(err.message) }
  }

  const team = employees.filter((e) => e.account_status === 'active')
  const searchQuery = employeeSearch.trim().toLowerCase()
  const filteredTeam = searchQuery
    ? team.filter((e) =>
        [e.full_name, e.email, e.job_title, e.team, e.assignment].some((v) => v?.toLowerCase().includes(searchQuery))
      )
    : team

  return (
    <ProviderLayout title="Team communication" breadcrumb="Employees">
      <div className="max-w-7xl space-y-4">
        {(error || employeesError) && <p role="alert" className="flex items-center justify-between bg-rose-50 text-rose-700 rounded-lg p-3 text-xs">{error || employeesError}<button onClick={() => setError('')} aria-label="Dismiss"><X size={14} /></button></p>}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Team */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Team</h2>
              <p className="text-[11px] text-slate-400">Select an employee to start a private chat.</p>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  aria-label="Search employees"
                  value={employeeSearch}
                  onChange={(e) => setEmployeeSearch(e.target.value)}
                  placeholder="Search employees..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {employeesLoading ? (
                  <p className="flex items-center gap-2 text-xs text-slate-400 py-2"><Loader2 size={14} className="animate-spin" /> Loading team...</p>
                ) : filteredTeam.map((e) => (
                  <button key={e.employee_id} type="button" disabled={openingEmployee !== null} onClick={() => selectEmployee(e.employee_id)} aria-pressed={directChat?.employee_id === e.employee_id} className={`w-full flex items-center gap-2.5 text-sm text-left rounded-lg p-2 disabled:opacity-60 ${directChat?.employee_id === e.employee_id ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'}`}>
                    <span className="relative w-8 h-8 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                      {employeeInitials(e.full_name)}
                      <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${e.duty_status === 'on_duty' ? 'bg-emerald-500' : e.duty_status === 'on_leave' ? 'bg-amber-400' : 'bg-slate-300'}`} title={DUTY_STATUSES[e.duty_status]} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block truncate">{e.full_name}</span>
                      {e.job_title && <span className="block text-[10px] text-slate-400 truncate">{e.job_title}</span>}
                    </div>
                    {openingEmployee === e.employee_id ? <Loader2 size={13} className="animate-spin" /> : directChats.find((chat) => chat.employee_id === e.employee_id)?.unread_count > 0 && <span aria-label="Unread messages" className="min-w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center px-1">{directChats.find((chat) => chat.employee_id === e.employee_id).unread_count}</span>}
                  </button>
                ))}
                {!employeesLoading && team.length === 0 && <p className="text-xs text-slate-400">No active employees. <Link to="/employees/directory" className="text-blue-600">Add employees</Link>.</p>}
                {!employeesLoading && team.length > 0 && filteredTeam.length === 0 && <p className="text-xs text-slate-400">No employees match "{employeeSearch.trim()}".</p>}
              </div>
              {directChats.some((chat) => chat.employee_provider_id !== chat.provider_id) && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <h3 className="text-xs font-bold text-slate-900">Other employee conversations</h3>
                  {directChats.filter((chat) => chat.employee_provider_id !== chat.provider_id).map((chat) => (
                    <button key={chat.chat_id} type="button" onClick={() => setDirectChat(chat)} aria-pressed={directChat?.chat_id === chat.chat_id} className={`w-full flex items-center gap-2 p-2 rounded-lg text-left ${directChat?.chat_id === chat.chat_id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                      <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-slate-800 truncate">{chat.employee_name}</span><span className="block text-[11px] text-slate-400 truncate">{chat.last_message || 'Start a conversation'}</span></span>
                      {chat.unread_count > 0 && <span aria-label="Unread messages" className="rounded-full bg-blue-600 text-white text-[10px] px-1.5 py-0.5">{chat.unread_count}</span>}
                    </button>
                  ))}
                </div>
              )}
              <p className="flex items-center gap-2 text-xs text-emerald-600 font-medium pt-2 border-t border-slate-100">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> {counts?.on_duty ?? 0} employee{counts?.on_duty === 1 ? '' : 's'} on duty
              </p>
            </div>
          </div>

          {/* Direct Chat */}
          <div className="lg:col-span-6 space-y-2">
            {directChat ? (
              <>
                <div className="flex justify-end items-center px-1 text-[11px]">
                  {directChat.employee_provider_id === directChat.provider_id && <Link to={`/employees/${directChat.employee_id}`} className="text-slate-500 hover:text-blue-600">Employee details →</Link>}
                </div>
                <DirectChat key={directChat.chat_id} chatId={directChat.chat_id} api={directChatApi} role="provider" onUpdated={loadDirectChats} />
              </>
            ) : (
              <div className="bg-white border border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center gap-2 text-center p-12 h-[calc(100vh-11rem)] min-h-[28rem]">
                <MessageSquare className="w-7 h-7 text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">No conversation selected</p>
                <p className="text-xs text-slate-400">Select an employee from the Team list to start a private chat.</p>
              </div>
            )}
          </div>

          {/* Announcements */}
          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Announcements</h2>
              {!addingAnnouncement && <button onClick={() => setAddingAnnouncement(true)} aria-label="New announcement" className="text-blue-600"><Plus size={16} /></button>}
            </div>
            {addingAnnouncement && <AnnouncementForm onCancel={() => setAddingAnnouncement(false)} onCreated={(a) => { setAnnouncements((list) => [a, ...(list || [])].sort((x, y) => (y.pinned - x.pinned) || (new Date(y.created_at) - new Date(x.created_at)))); setAddingAnnouncement(false) }} />}
            {!announcements && <Loader2 size={16} className="animate-spin text-slate-400" />}
            {announcements?.length === 0 && !addingAnnouncement && <p className="text-xs text-slate-400">No announcements yet. Post one to reach the whole team.</p>}
            {announcements?.map((a) => (
              <div key={a.announcement_id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  {a.pinned ? <span className="flex items-center gap-1 text-[10px] font-semibold text-blue-600 bg-blue-50 rounded px-2 py-0.5"><Pin size={11} /> Pinned</span> : <span />}
                  <div className="flex gap-2 text-slate-400">
                    <button onClick={() => togglePin(a)} aria-label={a.pinned ? 'Unpin' : 'Pin'} className="hover:text-blue-600"><Pin size={13} /></button>
                    <button onClick={() => removeAnnouncement(a)} aria-label="Delete announcement" className="hover:text-rose-600"><Trash2 size={13} /></button>
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-900">{a.title}</p>
                <p className="text-xs text-slate-600 whitespace-pre-wrap">{a.body}</p>
                <p className="text-[11px] text-slate-400">{shortDate(a.created_at)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ProviderLayout>
  )
}
