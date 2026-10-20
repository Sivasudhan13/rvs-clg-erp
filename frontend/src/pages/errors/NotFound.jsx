import React from 'react';
import { Link } from 'react-router-dom';
import { MdSearchOff } from 'react-icons/md';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F5F7F8] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
          <MdSearchOff className="text-[#64748B] text-4xl" />
        </div>
        <h1 className="text-7xl font-extrabold text-[#168447] mb-2">404</h1>
        <h2 className="text-xl font-semibold text-[#243047] mb-2">Page Not Found</h2>
        <p className="text-sm text-[#64748B] mb-6">
          The page you're looking for doesn't exist or has been moved.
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
