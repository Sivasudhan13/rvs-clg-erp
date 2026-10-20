import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MdEmail, MdCheckCircle } from 'react-icons/md';
import AuthLayout from '../../layouts/AuthLayout.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <AuthLayout>
      {submitted ? (
        <div className="flex flex-col items-center text-center py-4 space-y-3">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <MdCheckCircle className="text-[#168447] text-2xl" />
          </div>
          <h2 className="text-base font-semibold text-[#243047]">Check your inbox</h2>
          <p className="text-sm text-[#64748B]">
            If an account exists for <strong>{email}</strong>, a reset link will be sent.
            (Email sending requires backend configuration.)
          </p>
          <Link
            to="/login"
            className="mt-2 text-sm text-[#168447] hover:text-[#116638] hover:underline font-medium"
          >
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-center mb-2">
            <h2 className="text-base font-semibold text-[#243047]">Forgot your password?</h2>
            <p className="text-sm text-[#64748B] mt-1">
              Enter your email and we'll send you a reset link.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#243047] mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] text-lg" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white
                  text-[#243047] placeholder-[#64748B] focus:outline-none focus:ring-2
                  focus:ring-[#168447]/30 focus:border-[#168447]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-[#168447] hover:bg-[#116638] text-white text-sm
              font-medium rounded-lg transition-colors focus:outline-none focus:ring-2
              focus:ring-[#168447]/50"
          >
            Send Reset Link
          </button>

          <div className="text-center">
            <Link
              to="/login"
              className="text-xs text-[#64748B] hover:text-[#168447] hover:underline"
            >
              Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
