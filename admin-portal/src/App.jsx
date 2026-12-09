import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import CitizensDirectory from './pages/CitizensDirectory'
import CitizenDetail from './pages/CitizenDetail'
import CitizenApprovals from './pages/CitizenApprovals'
import ProvidersDirectory from './pages/ProvidersDirectory'
import ProviderDetail from './pages/ProviderDetail'
import ServiceRequests from './pages/ServiceRequests'
import CityIssues from './pages/CityIssues'
import IssueDetail from './pages/IssueDetail'
import Transportation from './pages/Transportation'
import Messages from './pages/Messages'
import Notifications from './pages/Notifications'
import AdminProfile from './pages/AdminProfile'
import ProtectedRoute from './components/ProtectedRoute'

// Old complaint links (/support/:id) open the same thread under Messages
function SupportRedirect() {
  const { id } = useParams()
  return <Navigate to={`/messages/citizens/${id}`} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>

        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/notifications" element={<Notifications />} />
        
        {/* Citizens */}
        <Route path="/citizens" element={<CitizensDirectory />} />
        <Route path="/citizens/approvals" element={<CitizenApprovals />} />
        <Route path="/citizens/:id" element={<CitizenDetail />} />
        
        {/* Providers */}
        <Route path="/providers" element={<ProvidersDirectory />} />
        <Route path="/providers/:id" element={<ProviderDetail />} />
        
        {/* Service Requests */}
        <Route path="/requests" element={<ServiceRequests />} />
        
        {/* City Issues */}
        <Route path="/city-issues" element={<CityIssues />} />
        <Route path="/city-issues/:id" element={<IssueDetail />} />
        
        {/* Transportation */}
        <Route path="/transportation" element={<Transportation />} />
        
        {/* Messages: citizens + service providers */}
        <Route path="/messages" element={<Navigate to="/messages/citizens" replace />} />
        <Route path="/messages/:channel" element={<Messages />} />
        <Route path="/messages/:channel/:id" element={<Messages />} />
        <Route path="/support" element={<Navigate to="/messages/citizens" replace />} />
        <Route path="/support/:id" element={<SupportRedirect />} />

        {/* Profile */}
        <Route path="/profile" element={<AdminProfile />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
