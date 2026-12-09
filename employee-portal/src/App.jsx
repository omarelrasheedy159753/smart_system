import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import Overview from './pages/Overview'
import MyTasks from './pages/MyTasks'
import TaskDetail from './pages/TaskDetail'
import TaskHistory from './pages/TaskHistory'
import Profile from './pages/Profile'
import ProtectedRoute from './components/ProtectedRoute'
import Messages from './pages/Messages'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        
        {/* Workspace Routes */}
        <Route element={<ProtectedRoute />}>
        <Route path="/overview" element={<Overview />} />
        <Route path="/tasks" element={<MyTasks />} />
        <Route path="/tasks/:id" element={<TaskDetail />} />
        <Route path="/history" element={<TaskHistory />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/messages" element={<Messages />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
