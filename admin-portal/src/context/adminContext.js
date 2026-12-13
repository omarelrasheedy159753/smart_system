import { createContext } from 'react'

// The signed-in administrator ({ admin_id, full_name, email }), set by ProtectedRoute
export const AdminContext = createContext(null)
