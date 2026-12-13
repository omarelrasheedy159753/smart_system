import { useCallback, useEffect, useState } from 'react'
import { getEmployees } from '../api/employeesApi'

export function useEmployees() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const refresh = useCallback(() => setVersion((value) => value + 1), [])
  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const result = await getEmployees()
        if (!cancelled) { setData(result); setError('') }
      } catch (err) { if (!cancelled) setError(err.message) }
    }
    load()
    window.addEventListener('focus', load)
    return () => { cancelled = true; window.removeEventListener('focus', load) }
  }, [version])
  return { employees: data?.employees || [], counts: data?.counts, loading: !data && !error, error, refresh }
}
