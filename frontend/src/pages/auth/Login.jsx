import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import AuthLayout from '../../layouts/AuthLayout.jsx';
import { useAuth } from '../../hooks/useAuth.js';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await login(data);
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('deactivated')) {
        setServerError('Your account has been deactivated. Please contact the administrator.');
      } else {
        setServerError('Invalid email or password. Please try again.');
      }
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <h2 className="text-center text-base font-semibold text-[#243047] mb-2">
          Sign in to your account
        </h2>

        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
            {serverError}
          </div>
        )}

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-[#243047] mb-1">
            Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] text-lg" />
            <input
              type="email"
              autoComplete="email"
              placeholder="you@college.edu"
              {...register('email')}
              className={`w-full pl-9 pr-3 py-2 text-sm border rounded-lg bg-white text-[#243047] placeholder-[#64748B]
                focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]
                ${errors.email ? 'border-red-400' : 'border-[#E2E8F0]'}`}
            />
          </div>
          {errors.email && (
            <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-[#243047] mb-1">
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] text-lg" />
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              {...register('password')}
              className={`w-full pl-9 pr-10 py-2 text-sm border rounded-lg bg-white text-[#243047] placeholder-[#64748B]
                focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]
                ${errors.password ? 'border-red-400' : 'border-[#E2E8F0]'}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#243047]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <MdVisibilityOff className="text-lg" /> : <MdVisibility className="text-lg" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
          )}
        </div>

        {/* Forgot password */}
        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-xs text-[#168447] hover:text-[#116638] hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 bg-[#168447] hover:bg-[#116638] disabled:bg-[#168447]/60
            text-white text-sm font-medium rounded-lg transition-colors focus:outline-none
            focus:ring-2 focus:ring-[#168447]/50"
        >
          {isSubmitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
    </AuthLayout>
  );
}
