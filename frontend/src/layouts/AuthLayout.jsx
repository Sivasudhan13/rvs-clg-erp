import React from 'react';

export default function AuthLayout({ children }) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F5F7F8] px-4">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        {/* Logo + heading */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-full bg-[#168447] flex items-center justify-center mb-3">
            <span className="text-white font-bold text-lg">RVS</span>
          </div>
          <h1 className="text-xl font-bold text-[#243047] text-center">
            RVS College of Engineering
          </h1>
          <p className="text-sm text-[#64748B] mt-1 text-center">
            Enterprise Resource Planning System
          </p>
        </div>

        {children}
      </div>
    </div>
  );
}
