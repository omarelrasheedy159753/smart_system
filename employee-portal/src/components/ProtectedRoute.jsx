import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { apiRequest } from '../api/client'
import { EmployeeSession } from '../session'

export default function ProtectedRoute() {
  const location = useLocation()
  const [session, setSession] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const key = `${location.key}:${attempt}`
  useEffect(() => {
    let cancelled = false
    const expired = () => setSession({ key, denied: true })
    window.addEventListener('employee-session-expired', expired)
    apiRequest('/auth/me').then((data) => { if (!cancelled) setSession({ key, employee: data.employee }) })
      .catch((error) => { if (!cancelled) setSession({ key, denied: [401,403].includes(error.status), error: error.message }) })
    return () => { cancelled = true; window.removeEventListener('employee-session-expired', expired) }
  }, [key])
  if (session?.key !== key) return <p className="p-10 text-center text-sm text-slate-500">Checking employee session...</p>
  if (session.denied) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (session.error) return <div className="p-10 text-center space-y-3"><p role="alert">{session.error}</p><button onClick={() => setAttempt((value) => value + 1)} className="text-blue-600">Try again</button></div>
  return <EmployeeSession.Provider value={session.employee}><Outlet /></EmployeeSession.Provider>
}
