import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getCurrentAdmin } from '../api/adminApi'
import { AdminContext } from '../context/adminContext'

// Only signed-in administrators get past this; everyone else goes to /login
export default function ProtectedRoute() {
  const location = useLocation()
  const [state, setState] = useState({ status: 'checking', admin: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    getCurrentAdmin()
      .then((admin) => { if (alive) setState({ status: 'ok', admin }) })
      .catch((err) => { if (alive) setState({ status: [401, 403, 404].includes(err.status) ? 'out' : 'error', admin: null }) })
    return () => { alive = false }
  }, [attempt])

  if (state.status === 'checking') {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500" role="status">Checking your session...</div>
  }
  if (state.status === 'out') return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (state.status === 'error') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-sm text-slate-600">
        <p role="alert">We couldn't verify your session.</p>
        <button onClick={() => { setState({ status: 'checking', admin: null }); setAttempt((a) => a + 1) }} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold">Try again</button>
      </div>
    )
  }
  return (
    <AdminContext.Provider value={state.admin}>
      <Outlet />
    </AdminContext.Provider>
  )
}
