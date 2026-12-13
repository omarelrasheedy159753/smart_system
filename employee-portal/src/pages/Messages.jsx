import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, MessageSquare, Search } from 'lucide-react'
import EmployeeLayout from '../layouts/EmployeeLayout'
import DirectChat from '../components/DirectChat'
import { directChatApi, getChats, getProviders, openChat } from '../api/chatApi'
import { useEmployee } from '../session'

export default function Messages() {
  const employee = useEmployee()
  const [chats, setChats] = useState(null)
  const [providers, setProviders] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [opening, setOpening] = useState(null)
  const openingBusy = useRef(false)

  const load = useCallback(async () => {
    try {
      const [list, directory] = await Promise.all([getChats(), getProviders()])
      setChats(list)
      setProviders(directory)
      setSelectedId((current) => current ?? list[0]?.chat_id ?? null)
      setError('')
    } catch (err) { setError(err.message) }
  }, [])
  const updated = useCallback(() => { load(); window.dispatchEvent(new Event('team-chat-updated')) }, [load])
  useEffect(() => {
    const initial = setTimeout(load, 0)
    const timer = setInterval(() => { if (document.visibilityState === 'visible') load() }, 5000)
    window.addEventListener('focus', load)
    return () => { clearTimeout(initial); clearInterval(timer); window.removeEventListener('focus', load) }
  }, [load])

  async function start(providerId) {
    if (openingBusy.current) return
    const existing = chats?.find((chat) => chat.provider_id === providerId)
    if (existing) { setSelectedId(existing.chat_id); return }
    openingBusy.current = true
    setOpening(providerId)
    setError('')
    try {
      const chat = await openChat(providerId)
      setChats((current) => [chat, ...(current || []).filter((item) => item.chat_id !== chat.chat_id)])
      setSelectedId(chat.chat_id)
      await load()
    } catch (err) { setError(err.message) }
    finally { openingBusy.current = false; setOpening(null) }
  }

  const query = search.trim().toLowerCase()
  const visibleProviders = providers?.filter((provider) => provider.organization_name.toLowerCase().includes(query))
  const chatsByProvider = new Map(chats?.map((chat) => [chat.provider_id, chat]))

  return (
    <EmployeeLayout breadcrumb="Workspace / Messages">
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
          <p className="text-xs text-slate-500 mt-1">Select any provider to chat privately. Blue double checks mean your message was seen.</p>
        </div>
        {error && <p role="alert" className="text-xs text-rose-700 bg-rose-50 p-3 rounded-lg">{error} <button type="button" onClick={load} className="font-semibold underline">Try again</button></p>}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
          <aside aria-label="Provider directory" className="lg:col-span-1 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">All providers</h2>
              {providers && <span className="text-[11px] text-slate-400">{providers.length}</span>}
            </div>
            <p className="text-[11px] text-slate-400">Choose a provider to start a conversation.</p>
            <div className="relative">
              <Search size={14} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="search" aria-label="Search providers" placeholder="Search providers..." value={search} onChange={(event) => setSearch(event.target.value)} className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
            <div className="space-y-1 max-h-[65vh] overflow-y-auto">
              {!providers && !error && <p className="flex items-center gap-2 text-xs text-slate-400 py-3"><Loader2 size={14} className="animate-spin" /> Loading providers...</p>}
              {visibleProviders?.map((provider) => {
                const chat = chatsByProvider.get(provider.provider_id)
                const selected = Boolean(chat && selectedId === chat.chat_id)
                return (
                  <button key={provider.provider_id} type="button" disabled={opening !== null} onClick={() => start(provider.provider_id)} aria-pressed={selected} className={`w-full flex items-center gap-2.5 rounded-lg p-3 text-left disabled:opacity-60 ${selected ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                    <span aria-hidden="true" className="w-8 h-8 shrink-0 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[11px] font-bold">{provider.organization_name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('')}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-slate-800 truncate">{provider.organization_name}</span>
                      {provider.provider_id === employee.provider_id && <span className="block text-[10px] text-blue-600 mt-0.5">Your provider</span>}
                      <span className="block text-[11px] text-slate-400 mt-1 truncate">{chat?.last_message || 'Start a conversation'}</span>
                    </span>
                    {opening === provider.provider_id ? <Loader2 size={14} className="animate-spin text-blue-600 shrink-0" /> : chat?.unread_count > 0 && <span aria-label="Unread messages" className="bg-blue-600 text-white text-[10px] rounded-full px-1.5 py-0.5">{chat.unread_count}</span>}
                  </button>
                )
              })}
              {providers?.length === 0 && <p className="text-xs text-slate-400 py-3">No providers available yet.</p>}
              {providers?.length > 0 && visibleProviders.length === 0 && <p className="text-xs text-slate-400 py-3">No providers match your search.</p>}
            </div>
          </aside>
          <div className="lg:col-span-3 min-w-0">
            {selectedId ? <DirectChat key={selectedId} chatId={selectedId} api={directChatApi} role="employee" onUpdated={updated} /> : providers && (
              <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center bg-white min-h-[28rem] flex flex-col items-center justify-center gap-3">
                <MessageSquare size={28} className="text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">Select a provider</p>
                <p className="text-xs text-slate-400">Choose from the provider list to start a private conversation.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </EmployeeLayout>
  )
}
