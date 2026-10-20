import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';

// Placeholder pages — will be replaced in subsequent phases
const Placeholder = ({ title }) => (
  <div className="flex items-center justify-center min-h-screen bg-brand-bg">
    <div className="erp-card p-8 text-center">
      <h1 className="text-xl font-semibold text-brand-text">{title}</h1>
      <p className="text-brand-muted mt-2 text-sm">This page is under construction.</p>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Placeholder title="Login" />} />
        <Route path="/dashboard" element={<Placeholder title="Dashboard" />} />
        <Route path="/master-settings/*" element={<Placeholder title="Master Settings" />} />
        <Route path="/academics/*" element={<Placeholder title="Academics" />} />
        <Route path="/reports/*" element={<Placeholder title="Reports" />} />
        <Route path="*" element={<Placeholder title="Page Not Found" />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
