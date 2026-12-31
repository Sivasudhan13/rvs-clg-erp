import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MdPersonAdd, MdSave, MdCancel, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import * as userService from '../../services/userService.js';
import * as departmentService from '../../services/departmentService.js';

const schema = z
  .object({
    prefix: z.string().optional(),
    firstName: z.string().min(2, 'First name must be at least 2 characters').trim(),
    lastName: z.string().min(2, 'Last name must be at least 2 characters').trim(),
    email: z.string().min(1, 'Email is required').email('Enter a valid email'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm password'),
    role: z.enum(
      [
        'admin',
        'hod',
        'faculty',
        'student',
        'staff',
        'coe_admin',
        'accounts_admin',
        'admission_admin',
        'placement_officer',
        'librarian',
        'lab_incharge',
      ],
      { required_error: 'Role is required' }
    ),
    department: z.string().optional(),
    employeeId: z.string().optional(),
    designation: z.string().optional(),
    isActive: z.boolean().default(true),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((d) => !['faculty', 'hod'].includes(d.role) || (d.department && d.department.trim() !== ''), {
    message: 'Department is required for Faculty and HOD',
    path: ['department'],
  });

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

function PasswordField({ label, required, registration, error, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} required={required} error={error}>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          {...registration}
          className={inputCls(!!error) + ' pr-9'}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#243047]"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <MdVisibilityOff className="text-base" /> : <MdVisibility className="text-base" />}
        </button>
      </div>
    </Field>
  );
}

export default function CreateStaff() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || 'faculty';
  const { toast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [deptLoading, setDeptLoading] = useState(true);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    departmentService
      .getDepartments({ isActive: true, limit: 100 })
      .then((res) => setDepartments(res.data ?? []))
      .catch(() => {}) // non-fatal
      .finally(() => setDeptLoading(false));
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      role: initialRole,
      isActive: true,
    },
  });

  const onSubmit = async (data) => {
    setSubmitError('');
    try {
      // eslint-disable-next-line no-unused-vars
      const { confirmPassword, ...rawPayload } = data;
      const payload = { ...rawPayload };
      ['department', 'employeeId', 'designation', 'prefix'].forEach((k) => {
        if (!payload[k] || payload[k] === '') delete payload[k];
      });
      await userService.createUser(payload);
      toast.success('Faculty / Staff user created successfully.');
      navigate(payload.role === 'faculty' ? '/academics/faculty-directory' : '/master-settings/users');
    } catch (err) {
      const msg = err?.message || 'Failed to create user.';
      setSubmitError(msg);
      toast.error(msg);
    }
  };

  return (
    <div>
      <PageHeader
        title="Create Staff Profile"
        subtitle="Add a new user to the ERP system"
        actions={
          <button
            onClick={() => navigate('/master-settings/users')}
            className="flex items-center gap-1 px-3 py-1.5 text-sm border border-[#E2E8F0] rounded-lg
              text-[#64748B] hover:bg-[#F5F7F8] transition-colors"
          >
            Cancel
          </button>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {submitError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-2.5">
            {submitError}
          </div>
        )}
        {/* Personal Information */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Personal Information</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Prefix">
              <select {...register('prefix')} className={inputCls(false)}>
                <option value="">—</option>
                {['Mr', 'Mrs', 'Ms', 'Dr', 'Prof'].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </Field>

            <Field label="First Name" required error={errors.firstName?.message}>
              <input
                type="text"
                placeholder="First name"
                {...register('firstName')}
                className={inputCls(!!errors.firstName)}
              />
            </Field>

            <Field label="Last Name" required error={errors.lastName?.message}>
              <input
                type="text"
                placeholder="Last name"
                {...register('lastName')}
                className={inputCls(!!errors.lastName)}
              />
            </Field>

            <Field label="Email" required error={errors.email?.message}>
              <input
                type="email"
                placeholder="user@college.edu"
                {...register('email')}
                className={inputCls(!!errors.email)}
              />
            </Field>
          </div>
        </div>

        {/* Employment & Role */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Employment & Role</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Role" required error={errors.role?.message}>
              <select {...register('role')} className={inputCls(!!errors.role)}>
                <option value="">Select role</option>
                <option value="faculty">Faculty</option>
                <option value="hod">HOD</option>
                <option value="admin">Admin</option>
                <option value="coe_admin">COE / Exam Cell Admin</option>
                <option value="accounts_admin">Accounts Admin</option>
                <option value="admission_admin">Admission Admin</option>
                <option value="placement_officer">Placement Officer</option>
                <option value="librarian">Librarian</option>
                <option value="lab_incharge">Lab In-Charge</option>
                <option value="staff">Staff</option>
                <option value="student">Student</option>
              </select>
            </Field>

            <Field label="Department" error={errors.department?.message}>
              <select {...register('department')} className={inputCls(!!errors.department)} disabled={deptLoading}>
                <option value="">
                  {deptLoading ? 'Loading…' : 'Select department'}
                </option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </Field>

            <Field label="Employee ID">
              <input
                type="text"
                placeholder="EMP001"
                {...register('employeeId')}
                className={inputCls(false)}
              />
            </Field>

            <Field label="Designation">
              <input
                type="text"
                placeholder="e.g. Associate Professor"
                {...register('designation')}
                className={inputCls(false)}
              />
            </Field>

            <Field label="Account Active">
              <label className="flex items-center gap-2 mt-1 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  {...register('isActive')}
                  className="w-4 h-4 accent-[#168447] rounded"
                />
                <span className="text-sm text-[#243047]">Active</span>
              </label>
            </Field>
          </div>
        </div>

        {/* Password */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Login Credentials</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <PasswordField
              label="Password"
              required
              registration={register('password')}
              error={errors.password?.message}
              placeholder="Minimum 8 characters"
            />
            <PasswordField
              label="Confirm Password"
              required
              registration={register('confirmPassword')}
              error={errors.confirmPassword?.message}
              placeholder="Repeat password"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 pb-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#168447] text-white
              rounded-lg hover:bg-[#116638] disabled:opacity-60 transition-colors"
          >
            <MdPersonAdd className="text-base" />
            {isSubmitting ? 'Creating…' : 'Create User'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/master-settings/users')}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-gray-100 text-[#64748B]
              rounded-lg hover:bg-gray-200 transition-colors"
          >
            <MdCancel className="text-base" />
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
