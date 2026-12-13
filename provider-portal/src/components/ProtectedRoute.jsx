import { useEffect, useState } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { getCurrentProvider } from '../api/authApi'
import { SessionContext } from '../session'
import { startPortalReceiptSync } from '../../../shared/messageReceipts'

// Lets the page show only when a provider is signed in; otherwise goes to /login
export default function ProtectedRoute() {
  const location = useLocation()
  const [attempt, setAttempt] = useState(0)
  const [session, setSession] = useState(null)
  const requestKey = `${location.key}:${attempt}`

  useEffect(() => {
    let active = true
    getCurrentProvider()
      .then((provider) => {
        if (active) setSession({ requestKey, status: 'authenticated', provider })
      })
      .catch((error) => {
        if (active) {
          setSession({
            requestKey,
            status: [401, 403, 404].includes(error.status) ? 'unauthenticated' : 'error',
          })
        }
      })
    return () => { active = false }
  }, [requestKey])

  const isAuthenticated = session?.status === 'authenticated'
  useEffect(() => {
    if (!isAuthenticated) return undefined
    return startPortalReceiptSync('provider')
  }, [isAuthenticated])

  // Keep showing the current page while re-checking on navigation
  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500" role="status">
        Checking your session...
      </div>
    )
  }

  if (session.status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (session.status === 'error') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-slate-600" role="alert">We couldn't verify your session. Please try again.</p>
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Try again
        </button>
        <Link to="/login" className="text-sm text-blue-600 hover:underline">Go to login</Link>
      </div>
    )
  }

  return (
    <SessionContext.Provider value={session.provider}>
      <Outlet />
    </SessionContext.Provider>
  )
}
