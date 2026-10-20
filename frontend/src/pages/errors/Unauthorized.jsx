import React from 'react';
import { Link } from 'react-router-dom';
import { MdLock } from 'react-icons/md';

export default function Unauthorized() {
  return (
    <div className="min-h-screen bg-[#F5F7F8] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
          <MdLock className="text-[#DC2626] text-4xl" />
        </div>
        <h1 className="text-7xl font-extrabold text-[#DC2626] mb-2">403</h1>
        <h2 className="text-xl font-semibold text-[#243047] mb-2">Access Denied</h2>
        <p className="text-sm text-[#64748B] mb-6">
          You don't have permission to access this page. Contact your administrator if you believe
          this is a mistake.
        </p>
        <Link
          to="/dashboard"
          className="inline-block px-5 py-2.5 bg-[#168447] text-white text-sm font-medium rounded-lg
            hover:bg-[#116638] transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
