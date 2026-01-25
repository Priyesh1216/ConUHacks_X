import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import UserPortal from './pages/UserPortal';
import AssistantDashboard from './pages/AssistantDashboard';
import ReportFoundItem from './pages/ReportFoundItem';
import Login from './pages/Login';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Main Landing Page (Accessible by all logged in users) */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <LandingPage />
              </ProtectedRoute>
            }
          />

          {/* User Portal / Inquiry (Accessible by both Admin and User) */}
          <Route
            path="/inquiry"
            element={
              <ProtectedRoute allowedRoles={['admin', 'user']}>
                <UserPortal />
              </ProtectedRoute>
            }
          />

          {/* Report Found Item (Accessible by both Admin and User) */}
          <Route
            path="/report-found"
            element={
              <ProtectedRoute allowedRoles={['admin', 'user']}>
                <ReportFoundItem />
              </ProtectedRoute>
            }
          />

          {/* Assistant Dashboard (Admin Only) */}
          <Route
            path="/assistant"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AssistantDashboard />
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to root */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
