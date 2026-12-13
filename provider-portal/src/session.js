import { createContext, useContext } from 'react'

// The signed-in provider ({ provider_id, organization_name, email }),
// provided by ProtectedRoute to every page behind the login.
export const SessionContext = createContext(null)

export function useSession() {
  return useContext(SessionContext)
}
