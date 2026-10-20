import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MdLock, MdVisibility, MdVisibilityOff, MdSave, MdCancel } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { changePassword } from '../../services/authService.js';

const schema = z
  .object({
    oldPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const Field = ({ label, required, children, error }) => (
  <div>
    <label className="block text-xs font-medium text-[#64748B] mb-1">
      {label}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
  </div>
);

function PasswordInput({ registration, error, placeholder }) {
  const [show, setShow] = useState(false);
  const inputCls = error
    ? 'border-red-400 focus:border-red-400'
    : 'border-[#E2E8F0] focus:border-[#168447]';

  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        placeholder={placeholder}
        {...registration}
        className={`w-full px-3 py-2 pr-9 text-sm border rounded-lg bg-white text-[#243047]
          focus:outline-none focus:ring-2 focus:ring-[#168447]/30 transition-colors ${inputCls}`}
      />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#243047]"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <MdVisibilityOff className="text-lg" /> : <MdVisibility className="text-lg" />}
      </button>
    </div>
  );
}

export default function ChangePassword() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [toast, setToast] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setServerError('');
    try {
      await changePassword({ oldPassword: data.oldPassword, newPassword: data.newPassword });
      setToast({ type: 'success', msg: 'Password changed successfully.' });
      reset();
      setTimeout(() => setToast(null), 3500);
    } catch (err) {
      const msg =
        err?.response?.data?.message ?? 'Failed to change password. Please try again.';
      setServerError(msg);
    }
  };

  return (
    <div>
      <PageHeader title="Change Password" />

      <div className="max-w-md">
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-full bg-[#168447]/10 flex items-center justify-center">
              <MdLock className="text-[#168447] text-base" />
            </div>
            <p className="text-sm text-[#64748B]">
              Choose a strong password with at least 8 characters, one uppercase letter, and one number.
            </p>
          </div>

          {serverError && (
            <div className="mb-4 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Field label="Current Password" required error={errors.oldPassword?.message}>
              <PasswordInput
                registration={register('oldPassword')}
                error={!!errors.oldPassword}
                placeholder="Enter current password"
              />
            </Field>

            <Field label="New Password" required error={errors.newPassword?.message}>
              <PasswordInput
                registration={register('newPassword')}
                error={!!errors.newPassword}
                placeholder="Enter new password"
              />
            </Field>

            <Field label="Confirm New Password" required error={errors.confirmPassword?.message}>
              <PasswordInput
                registration={register('confirmPassword')}
                error={!!errors.confirmPassword}
                placeholder="Confirm new password"
              />
            </Field>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#168447] text-white
                  rounded-lg hover:bg-[#116638] disabled:opacity-60 transition-colors"
              >
                <MdSave className="text-base" />
                {isSubmitting ? 'Saving…' : 'Change Password'}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-gray-100 text-[#64748B]
                  rounded-lg hover:bg-gray-200 transition-colors"
              >
                <MdCancel className="text-base" />
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg text-sm text-white
            ${toast.type === 'success' ? 'bg-[#168447]' : 'bg-[#DC2626]'}`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
