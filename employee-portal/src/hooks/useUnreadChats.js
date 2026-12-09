import { useEffect, useState } from 'react'
import { getChats } from '../api/chatApi'
export function useUnreadChats() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let cancelled = false
    async function load() {
      try { const chats = await getChats(); if (!cancelled) setCount(chats.reduce((sum, chat) => sum + chat.unread_count, 0)) }
      catch { /* The Messages page shows connection errors. */ }
    }
    load()
    const timer = setInterval(() => { if (document.visibilityState === 'visible') load() }, 10000)
    window.addEventListener('focus', load)
    window.addEventListener('team-chat-updated', load)
    return () => { cancelled = true; clearInterval(timer); window.removeEventListener('focus', load); window.removeEventListener('team-chat-updated', load) }
  }, [])
  return count
}
