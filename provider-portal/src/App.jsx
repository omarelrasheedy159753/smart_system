import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import IncomingRequests from './pages/IncomingRequests'
import RequestDetail from './pages/RequestDetail'
import AppointmentCalendar from './pages/AppointmentCalendar'
import OfferedServices from './pages/OfferedServices'
import AddService from './pages/AddService'
import Messages from './pages/Messages'
import Settings from './pages/Settings'
import ManageBuses from './pages/ManageBuses'
import RoutesAndTimetables from './pages/RoutesAndTimetables'
import EmployeeDirectory from './pages/EmployeeDirectory'
import EmployeeDetail from './pages/EmployeeDetail'
import TaskBoard from './pages/TaskBoard'
import EmployeePerformance from './pages/EmployeePerformance'
import TeamCommunication from './pages/TeamCommunication'
import EmployeeComplaints from './pages/EmployeeComplaints'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        
        {/* Core Provider Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Services */}
        <Route path="/services/requests" element={<IncomingRequests />} />
        <Route path="/services/requests/:id" element={<RequestDetail />} />
        <Route path="/services/calendar" element={<AppointmentCalendar />} />
        <Route path="/services/offered" element={<OfferedServices />} />
        <Route path="/services/add" element={<AddService />} />
        
        {/* Messages */}
        <Route path="/messages" element={<Messages />} />
        
        {/* Transportation */}
        <Route path="/transportation/buses" element={<ManageBuses />} />
        <Route path="/transportation/routes" element={<RoutesAndTimetables />} />
        
        {/* Employees */}
        <Route path="/employees/directory" element={<EmployeeDirectory />} />
        <Route path="/employees/:id" element={<EmployeeDetail />} />
        <Route path="/employees/tasks" element={<TaskBoard />} />
        <Route path="/employees/performance" element={<EmployeePerformance />} />
        <Route path="/employees/communication" element={<TeamCommunication />} />
        <Route path="/employees/complaints" element={<EmployeeComplaints />} />
        
        {/* Settings */}
        <Route path="/settings" element={<Settings />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
