import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MdSave, MdRefresh, MdCancel } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.jsx';
import * as userService from '../../services/userService.js';

const schema = z.object({
  prefix: z.string().min(1, 'Required'),
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Last name is required'),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  altMobile: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{10}$/.test(v), 'Mobile must be 10 digits'),
  motherTongue: z.string().optional(),
  geoArea: z.string().optional(),
});

const inputCls = (hasError) =>
  `w-full px-3 py-2 text-sm border rounded-lg bg-white text-[#243047] placeholder-[#64748B]
   focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]
   ${hasError ? 'border-red-400' : 'border-[#E2E8F0]'}`;

const SectionTitle = ({ children }) => (
  <h3 className="text-sm font-semibold text-[#243047] bg-[#F5F7F8] border border-[#E2E8F0] rounded px-3 py-2 mb-4">
    {children}
  </h3>
);

const Field = ({ label, required, children, error }) => (
  <div>
    <label className="block text-xs font-medium text-[#64748B] mb-1">
      {label}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
  </div>
);

export default function MyProfile() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (user) {
      reset({
        prefix: user.prefix || 'Mr',
        firstName: user.firstName || '',
        middleName: user.middleName || '',
        lastName: user.lastName || '',
        gender: user.gender || '',
        dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
        altMobile: user.altMobile || '',
        motherTongue: user.motherTongue || '',
        geoArea: user.geoArea || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (data) => {
    try {
      await userService.updateUser(user._id, data);

      if (photoFile) {
        const fd = new FormData();
        fd.append('photo', photoFile);
        await userService.uploadPhoto(user._id, fd);
      }

      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile. Please try again.');
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const initials = user?.firstName
    ? `${user.firstName[0]}${user.lastName?.[0] ?? ''}`.toUpperCase()
    : 'U';

  return (
    <div>
      <PageHeader title="My Profile" />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal Information */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Personal Information</SectionTitle>

          {/* Profile photo row */}
          <div className="flex items-center gap-4 mb-5">
            {photoPreview || user?.profilePhoto ? (
              <img
                src={photoPreview ?? user.profilePhoto}
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover border border-[#E2E8F0]"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#168447] flex items-center justify-center flex-shrink-0">
                <span className="text-white text-xl font-bold">{initials}</span>
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-[#243047]">{user?.email}</p>
              <p className="text-xs text-[#64748B] mt-0.5">
                {user?.role?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </p>
              <label className="mt-2 inline-block cursor-pointer">
                <span className="text-xs font-medium px-2 py-1 rounded bg-[#168447]/10 text-[#168447] hover:bg-[#168447]/20 transition-colors">
                  Change Photo
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Prefix" required error={errors.prefix?.message}>
              <select {...register('prefix')} className={inputCls(!!errors.prefix)}>
                {['Mr', 'Mrs', 'Ms', 'Dr'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </Field>

            <Field label="First Name" required error={errors.firstName?.message}>
              <input type="text" {...register('firstName')} className={inputCls(!!errors.firstName)} />
            </Field>

            <Field label="Middle Name">
              <input type="text" {...register('middleName')} className={inputCls(false)} />
            </Field>

            <Field label="Last Name" required error={errors.lastName?.message}>
              <input type="text" {...register('lastName')} className={inputCls(!!errors.lastName)} />
            </Field>

            <Field label="Gender">
              <select {...register('gender')} className={inputCls(false)}>
                <option value="">Select gender</option>
                {['Male', 'Female', 'Other'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </Field>

            <Field label="Date of Birth">
              <input type="date" {...register('dateOfBirth')} className={inputCls(false)} />
            </Field>

            <Field label="College Email">
              <input
                type="email"
                readOnly
                defaultValue={user?.email ?? ''}
                className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed`}
              />
            </Field>

            <Field label="Alternative Mobile" error={errors.altMobile?.message}>
              <input type="tel" maxLength={10} {...register('altMobile')} className={inputCls(!!errors.altMobile)} />
            </Field>

            <Field label="Mother Tongue">
              <input type="text" {...register('motherTongue')} className={inputCls(false)} />
            </Field>

            <Field label="Geographical Area">
              <input type="text" {...register('geoArea')} className={inputCls(false)} />
            </Field>
          </div>
        </div>

        {/* Account Information (read-only) */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Account Information</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Employee ID">
              <input
                readOnly
                defaultValue={user?.employeeId ?? '—'}
                className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed`}
              />
            </Field>
            <Field label="Role">
              <input
                readOnly
                defaultValue={
                  user?.role?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ?? '—'
                }
                className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed`}
              />
            </Field>
            <Field label="Account Status">
              <input
                readOnly
                defaultValue={user?.isActive ? 'Active' : 'Inactive'}
                className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed`}
              />
            </Field>
            <Field label="Last Login">
              <input
                readOnly
                defaultValue={
                  user?.lastLogin
                    ? new Date(user.lastLogin).toLocaleString()
                    : '—'
                }
                className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed`}
              />
            </Field>
          </div>
        </div>

        {/* Form Controls */}
        <div className="flex flex-wrap gap-3 pb-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#168447] text-white
              rounded-lg hover:bg-[#116638] disabled:opacity-60 transition-colors"
          >
            <MdSave className="text-base" />
            {isSubmitting ? 'Saving…' : 'Save Changes'}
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
          <button
            type="button"
            onClick={() => reset()}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium border border-[#E2E8F0]
              text-[#64748B] rounded-lg hover:bg-[#F5F7F8] transition-colors"
          >
            <MdRefresh className="text-base" />
            Reset Form
          </button>
        </div>
      </form>

    </div>
  );
}
