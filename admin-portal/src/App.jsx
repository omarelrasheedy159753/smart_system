import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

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
import SupportInbox from './pages/SupportInbox'
import TicketDetail from './pages/TicketDetail'
import AdminProfile from './pages/AdminProfile'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        
        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
        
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
        
        {/* Support */}
        <Route path="/support" element={<SupportInbox />} />
        <Route path="/support/:id" element={<TicketDetail />} />
        
        {/* Profile */}
        <Route path="/profile" element={<AdminProfile />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
