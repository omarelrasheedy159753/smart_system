import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import LiveTracking from './pages/LiveTracking';
import RoutesAndStops from './pages/RoutesAndStops';
import ReportIssue from './pages/ReportIssue';
import BrowseServices from './pages/BrowseServices';
import ServiceDetail from './pages/ServiceDetail';
import MyBookings from './pages/MyBookings';
import Complaints from './pages/Complaints';
import Notifications from './pages/Notifications';
import ProfileSettings from './pages/ProfileSettings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/live-tracking" element={<LiveTracking />} />
          <Route path="/routes" element={<RoutesAndStops />} />
          <Route path="/report-issue" element={<ReportIssue />} />
          <Route path="/browse-services" element={<BrowseServices />} />
          <Route path="/service/:id" element={<ServiceDetail />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/complaints" element={<Complaints />} />
          <Route path="/messages" element={<Navigate to="/complaints" replace />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<ProfileSettings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
