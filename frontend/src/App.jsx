import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

// Placeholder pages — will be replaced in subsequent phases
const Placeholder = ({ title }) => (
  <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-8 text-center">
    <h1 className="text-xl font-semibold text-[#243047]">{title}</h1>
    <p className="text-[#64748B] mt-2 text-sm">This page is under construction.</p>
  </div>
);

const LoginPage = () => (
  <AuthLayout>
    <Placeholder title="Login" />
  </AuthLayout>
);

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected routes inside the dashboard layout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Placeholder title="Dashboard" />} />
            <Route path="/master-settings/*" element={<Placeholder title="Master Settings" />} />
            <Route path="/academics/*" element={<Placeholder title="Academics" />} />
            <Route path="/reports/*" element={<Placeholder title="Reports" />} />
            <Route path="/profile" element={<Placeholder title="My Profile" />} />
            <Route path="/change-password" element={<Placeholder title="Change Password" />} />
          </Route>
        </Route>

        <Route path="*" element={<Placeholder title="Page Not Found" />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
