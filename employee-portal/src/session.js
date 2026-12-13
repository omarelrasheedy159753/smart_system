import { createContext, useContext } from 'react'
export const EmployeeSession = createContext(null)
export const useEmployee = () => useContext(EmployeeSession)
