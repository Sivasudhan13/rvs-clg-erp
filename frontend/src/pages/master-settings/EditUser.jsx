import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MdArrowBack, MdSave, MdRefresh, MdCancel } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';

const schema = z.object({
  userType: z.string().min(1, 'Required'),
  prefix: z.string().min(1, 'Required'),
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Last name is required'),
  gender: z.string().min(1, 'Required'),
  dateOfBirth: z.string().optional(),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  altMobile: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{10}$/.test(v), 'Mobile must be 10 digits'),
  motherTongue: z.string().optional(),
  geoArea: z.string().optional(),
  religion: z.string().optional(),
  caste: z.string().optional(),
  employeeId: z.string().optional(),
  department: z.string().optional(),
  designation: z.string().optional(),
  joiningDate: z.string().optional(),
  employmentStatus: z.string().optional(),
  experience: z.string().optional(),
  reportingManager: z.string().optional(),
  profileStatus: z.string().optional(),
  loginRequired: z.string().optional(),
  role: z.string().optional(),
  isActive: z.boolean().optional(),
});

const sampleUser = {
  userId: 'USR001',
  userType: 'Staff',
  prefix: 'Dr',
  firstName: 'Ramesh',
  middleName: '',
  lastName: 'Kumar',
  gender: 'Male',
  dateOfBirth: '1985-04-15',
  email: 'ramesh.kumar@college.edu',
  altMobile: '9876543210',
  motherTongue: 'Tamil',
  geoArea: 'Urban',
  religion: 'Hindu',
  caste: '',
  employeeId: 'EMP001',
  department: 'CSE',
  designation: 'Associate Professor',
  joiningDate: '2018-07-01',
  employmentStatus: 'active',
  experience: '6',
  reportingManager: '',
  profileStatus: 'active',
  loginRequired: 'Yes',
  role: 'faculty',
  isActive: true,
};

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

const inputCls = (hasError) =>
  `w-full px-3 py-2 text-sm border rounded-lg bg-white text-[#243047] placeholder-[#64748B]
   focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]
   ${hasError ? 'border-red-400' : 'border-[#E2E8F0]'}`;

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    // Pre-fill with mock data for id='1', else empty defaults
    if (id === '1') {
      reset(sampleUser);
    }
  }, [id, reset]);

  const onSubmit = async (data) => {
    await new Promise((r) => setTimeout(r, 600));
    console.log('Saved:', data);
    setToast({ type: 'success', msg: 'User profile updated successfully.' });
    setTimeout(() => setToast(null), 3500);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div>
      <PageHeader
        title={`Edit User${id ? ` — ID: ${id}` : ''}`}
        actions={
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 px-3 py-1.5 text-sm border border-[#E2E8F0] rounded-lg
              text-[#64748B] hover:bg-[#F5F7F8] transition-colors"
          >
            <MdArrowBack className="text-base" />
            Back
          </button>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

        {/* Section 1: Personal Information */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Personal Information</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {/* User ID (read-only) */}
            <Field label="User ID">
              <input
                readOnly
                defaultValue={id === '1' ? sampleUser.userId : ''}
                className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed`}
              />
            </Field>

            {/* Basic User Type */}
            <Field label="Basic User Type" required error={errors.userType?.message}>
              <select {...register('userType')} className={inputCls(!!errors.userType)}>
                <option value="">Select type</option>
                {['Staff', 'Student', 'Admin'].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </Field>

            {/* Prefix */}
            <Field label="Prefix" required error={errors.prefix?.message}>
              <select {...register('prefix')} className={inputCls(!!errors.prefix)}>
                <option value="">Select prefix</option>
                {['Mr', 'Mrs', 'Ms', 'Dr'].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </Field>

            {/* First Name */}
            <Field label="First Name" required error={errors.firstName?.message}>
              <input type="text" {...register('firstName')} className={inputCls(!!errors.firstName)} />
            </Field>

            {/* Middle Name */}
            <Field label="Middle Name">
              <input type="text" {...register('middleName')} className={inputCls(false)} />
            </Field>

            {/* Last Name */}
            <Field label="Last Name" required error={errors.lastName?.message}>
              <input type="text" {...register('lastName')} className={inputCls(!!errors.lastName)} />
            </Field>

            {/* Gender */}
            <Field label="Gender" required error={errors.gender?.message}>
              <select {...register('gender')} className={inputCls(!!errors.gender)}>
                <option value="">Select gender</option>
                {['Male', 'Female', 'Other'].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </Field>

            {/* Date of Birth */}
            <Field label="Date of Birth">
              <input type="date" {...register('dateOfBirth')} className={inputCls(false)} />
            </Field>

            {/* College Email */}
            <Field label="College Email" required error={errors.email?.message}>
              <input type="email" {...register('email')} className={inputCls(!!errors.email)} />
            </Field>

            {/* Alt Mobile */}
            <Field label="Alternative Mobile" error={errors.altMobile?.message}>
              <input type="tel" maxLength={10} {...register('altMobile')} className={inputCls(!!errors.altMobile)} />
            </Field>

            {/* Mother Tongue */}
            <Field label="Mother Tongue">
              <input type="text" {...register('motherTongue')} className={inputCls(false)} />
            </Field>

            {/* Geographical Area */}
            <Field label="Geographical Area">
              <input type="text" {...register('geoArea')} className={inputCls(false)} />
            </Field>

            {/* Religion */}
            <Field label="Religion">
              <input type="text" {...register('religion')} className={inputCls(false)} />
            </Field>

            {/* Caste */}
            <Field label="Caste">
              <input type="text" {...register('caste')} className={inputCls(false)} />
            </Field>

            {/* Profile Photo */}
            <Field label="Profile Photograph">
              <div className="flex items-center gap-3">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-10 h-10 rounded-full object-cover border border-[#E2E8F0]"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#168447] flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-sm font-bold">RK</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="text-xs text-[#64748B] file:mr-2 file:py-1 file:px-2 file:rounded file:border-0
                    file:text-xs file:font-medium file:bg-[#168447]/10 file:text-[#168447]
                    hover:file:bg-[#168447]/20"
                />
              </div>
            </Field>
          </div>
        </div>

        {/* Section 2: Employment Information */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Employment Information</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Employee ID">
              <input type="text" {...register('employeeId')} className={inputCls(false)} />
            </Field>
            <Field label="Department">
              <select {...register('department')} className={inputCls(false)}>
                <option value="">Select department</option>
                {['CSE', 'ECE', 'MECH'].map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </Field>
            <Field label="Designation">
              <input type="text" {...register('designation')} className={inputCls(false)} />
            </Field>
            <Field label="Joining Date">
              <input type="date" {...register('joiningDate')} className={inputCls(false)} />
            </Field>
            <Field label="Employment Status">
              <select {...register('employmentStatus')} className={inputCls(false)}>
                <option value="">Select status</option>
                <option value="active">Active</option>
                <option value="on-leave">On Leave</option>
                <option value="resigned">Resigned</option>
              </select>
            </Field>
            <Field label="Experience (years)">
              <input type="text" {...register('experience')} className={inputCls(false)} />
            </Field>
            <Field label="Reporting Manager">
              <input type="text" {...register('reportingManager')} className={inputCls(false)} />
            </Field>
          </div>
        </div>

        {/* Section 3: Account Information */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Account Information</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Profile Status">
              <select {...register('profileStatus')} className={inputCls(false)}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>

            {/* Login Required radio */}
            <Field label="Login Required">
              <div className="flex gap-4 mt-1">
                {['Yes', 'No'].map((v) => (
                  <label key={v} className="flex items-center gap-1.5 text-sm text-[#243047] cursor-pointer">
                    <input type="radio" value={v} {...register('loginRequired')} className="accent-[#168447]" />
                    {v}
                  </label>
                ))}
              </div>
            </Field>

            <Field label="Assigned Role">
              <select {...register('role')} className={inputCls(false)}>
                <option value="">Select role</option>
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="hod">HOD</option>
                <option value="faculty">Faculty</option>
                <option value="student">Student</option>
              </select>
            </Field>

            {/* Account Active Status */}
            <Field label="Account Active Status">
              <label className="flex items-center gap-2 mt-1 cursor-pointer">
                <input type="checkbox" {...register('isActive')} className="w-4 h-4 accent-[#168447] rounded" />
                <span className="text-sm text-[#243047]">Active</span>
              </label>
            </Field>

            {/* Last Login (read-only) */}
            <Field label="Last Login">
              <input
                readOnly
                defaultValue="---"
                className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed`}
              />
            </Field>

            {/* Password Reset Status (read-only) */}
            <Field label="Password Reset Status">
              <input
                readOnly
                defaultValue="Not Requested"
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

      {/* Toast notification */}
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
