import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api/client'
export function useTasks() {
  const [tasks, setTasks] = useState(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const refresh = useCallback(() => setVersion((value) => value + 1), [])
  useEffect(() => {
    let cancelled = false
    let busy = false
    async function load() {
      if (busy) return
      busy = true
      try { const data = await apiRequest('/tasks'); if (!cancelled) { setTasks(data.tasks); setError('') } }
      catch (err) { if (!cancelled) setError(err.message) }
      finally { busy = false }
    }
    load()
    const timer = setInterval(load, 30000)
    window.addEventListener('focus', load)
    return () => { cancelled = true; clearInterval(timer); window.removeEventListener('focus', load) }
  }, [version])
  return { tasks: tasks || [], loading: !tasks && !error, error, refresh }
}
