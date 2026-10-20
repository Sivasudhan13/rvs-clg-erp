import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import dayjs from 'dayjs';
import {
  MdArrowBack, MdSave, MdRefresh, MdCancel, MdLockReset, MdEdit,
} from 'react-icons/md';
import PageHeader from '../../components/layout/PageHeader.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Modal from '../../components/common/Modal.jsx';
import { useToast } from '../../hooks/useToast.jsx';
import * as userService from '../../services/userService.js';
import * as departmentService from '../../services/departmentService.js';
import { useAuth } from '../../hooks/useAuth.js';

const schema = z.object({
  prefix: z.string().optional(),
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  middleName: z.string().optional(),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  gender: z.string().optional(),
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
  isActive: z.boolean().optional(),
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

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user: currentUser } = useAuth();

  const [fetchedUser, setFetchedUser] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  // Role change modal
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [newRole, setNewRole] = useState('');
  // Reset credentials
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [tempPassword, setTempPassword] = useState(null);
  const [tempPasswordModal, setTempPasswordModal] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setPageLoading(true);
      setPageError(null);
      try {
        const [userRes, deptRes] = await Promise.all([
          userService.getUserById(id),
          departmentService.getDepartments({ isActive: true, limit: 100 }),
        ]);
        if (!cancelled) {
          const u = userRes.data;
          setFetchedUser(u);
          setDepartments(deptRes.data ?? []);
          reset({
            prefix: u.prefix ?? '',
            firstName: u.firstName ?? '',
            middleName: u.middleName ?? '',
            lastName: u.lastName ?? '',
            gender: u.gender ?? '',
            dateOfBirth: u.dateOfBirth ? u.dateOfBirth.slice(0, 10) : '',
            email: u.email ?? '',
            altMobile: u.altMobile ?? '',
            motherTongue: u.motherTongue ?? '',
            geoArea: u.geoArea ?? '',
            religion: u.religion ?? '',
            caste: u.caste ?? '',
            employeeId: u.employeeId ?? '',
            department: u.department?._id ?? u.department ?? '',
            designation: u.designation ?? '',
            joiningDate: u.joiningDate ? u.joiningDate.slice(0, 10) : '',
            employmentStatus: u.employmentStatus ?? '',
            experience: u.experience ? String(u.experience) : '',
            isActive: u.isActive ?? true,
          });
        }
      } catch (err) {
        if (!cancelled) setPageError(err?.message || 'Failed to load user.');
      } finally {
        if (!cancelled) setPageLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id, reset]);

  const onSubmit = async (data) => {
    try {
      // Build payload — only send defined non-empty fields
      const payload = {};
      Object.entries(data).forEach(([k, v]) => {
        if (v !== undefined && v !== '') payload[k] = v;
      });

      await userService.updateUser(id, payload);

      // Upload photo if changed
      if (photoFile) {
        const fd = new FormData();
        fd.append('photo', photoFile);
        await userService.uploadPhoto(id, fd);
      }

      toast.success('User profile updated successfully.');
      navigate('/master-settings/users');
    } catch (err) {
      toast.error(err?.message || 'Failed to update user.');
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleRoleChange = async () => {
    if (!newRole) return;
    try {
      await userService.updateRole(id, newRole);
      toast.success('Role updated successfully.');
      setRoleModalOpen(false);
      // Refresh user data
      const res = await userService.getUserById(id);
      setFetchedUser(res.data);
    } catch (err) {
      toast.error(err?.message || 'Failed to update role.');
    }
  };

  const handleResetCredentials = async () => {
    try {
      const res = await userService.resetCredentials(id);
      setResetConfirmOpen(false);
      if (res.data?.tempPassword) {
        setTempPassword(res.data.tempPassword);
        setTempPasswordModal(true);
      } else {
        toast.success('Credentials reset. Temporary password sent to user.');
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to reset credentials.');
      setResetConfirmOpen(false);
    }
  };

  const initials = fetchedUser
    ? `${fetchedUser.firstName?.[0] ?? ''}${fetchedUser.lastName?.[0] ?? ''}`.toUpperCase()
    : 'U';

  if (pageLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (pageError) {
    return <ErrorState message={pageError} onRetry={() => window.location.reload()} />;
  }

  return (
    <div>
      <PageHeader
        title={`Edit User — ${fetchedUser?.firstName ?? ''} ${fetchedUser?.lastName ?? ''}`}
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

          {/* Photo row */}
          <div className="flex items-center gap-4 mb-5">
            {photoPreview || fetchedUser?.profilePhoto ? (
              <img
                src={photoPreview ?? fetchedUser.profilePhoto}
                alt="Profile"
                className="w-14 h-14 rounded-full object-cover border border-[#E2E8F0] flex-shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[#168447] flex items-center justify-center flex-shrink-0">
                <span className="text-white text-lg font-bold">{initials}</span>
              </div>
            )}
            <div>
              <label className="cursor-pointer">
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
            <Field label="Prefix">
              <select {...register('prefix')} className={inputCls(false)}>
                <option value="">—</option>
                {['Mr', 'Mrs', 'Ms', 'Dr', 'Prof'].map((v) => (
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

            <Field label="College Email" required error={errors.email?.message}>
              <input type="email" {...register('email')} className={inputCls(!!errors.email)} />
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

            <Field label="Religion">
              <input type="text" {...register('religion')} className={inputCls(false)} />
            </Field>

            <Field label="Caste">
              <input type="text" {...register('caste')} className={inputCls(false)} />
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
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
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
          </div>
        </div>

        {/* Section 3: Account Information */}
        <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-sm p-5">
          <SectionTitle>Account Information</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Field label="Account Active Status">
              <label className="flex items-center gap-2 mt-1 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('isActive')}
                  className="w-4 h-4 accent-[#168447] rounded"
                />
                <span className="text-sm text-[#243047]">Active</span>
              </label>
            </Field>

            <Field label="Assigned Role">
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={fetchedUser?.role ?? '—'}
                  className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed flex-1`}
                />
                <button
                  type="button"
                  onClick={() => { setNewRole(fetchedUser?.role ?? ''); setRoleModalOpen(true); }}
                  className="p-2 text-[#168447] hover:bg-[#168447]/10 rounded transition-colors"
                  title="Change role"
                >
                  <MdEdit className="text-base" />
                </button>
              </div>
            </Field>

            <Field label="Last Login">
              <input
                readOnly
                value={
                  fetchedUser?.lastLogin
                    ? dayjs(fetchedUser.lastLogin).format('DD MMM YYYY HH:mm')
                    : '—'
                }
                className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed`}
              />
            </Field>

            <Field label="Password Reset Required">
              <input
                readOnly
                value={fetchedUser?.passwordResetRequired ? 'Yes' : 'No'}
                className={`${inputCls(false)} bg-[#F5F7F8] cursor-not-allowed`}
              />
            </Field>
          </div>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium border border-[#E2E8F0]
                text-[#64748B] rounded-lg hover:bg-[#F5F7F8] transition-colors"
            >
              <MdLockReset className="text-base" />
              Reset Credentials
            </button>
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

      {/* Role Change Modal */}
      <Modal
        isOpen={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title="Change User Role"
        size="sm"
      >
        <p className="text-sm text-[#64748B] mb-3">Select a new role for this user.</p>
        <select
          value={newRole}
          onChange={(e) => setNewRole(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white text-[#243047]
            focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447] mb-4"
        >
          <option value="">Select role</option>
          {currentUser?.role === 'super_admin' && (
            <option value="super_admin">Super Admin</option>
          )}
          <option value="admin">Admin</option>
          <option value="hod">HOD</option>
          <option value="faculty">Faculty</option>
          <option value="student">Student</option>
          <option value="staff">Staff</option>
        </select>
        <div className="flex gap-3 justify-end">
          <button
            onClick={() => setRoleModalOpen(false)}
            className="px-4 py-2 text-sm font-medium text-[#64748B] bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleRoleChange}
            className="px-4 py-2 text-sm font-medium text-white bg-[#168447] rounded-lg hover:bg-[#116638] transition-colors"
          >
            Update Role
          </button>
        </div>
      </Modal>

      {/* Reset Credentials Confirm */}
      <ConfirmDialog
        isOpen={resetConfirmOpen}
        title="Reset Credentials"
        message="This will generate a temporary password for this user. Continue?"
        variant="warning"
        confirmLabel="Reset"
        onConfirm={handleResetCredentials}
        onCancel={() => setResetConfirmOpen(false)}
      />

      {/* Temp Password Modal */}
      <Modal
        isOpen={tempPasswordModal}
        onClose={() => { setTempPasswordModal(false); setTempPassword(null); }}
        title="Temporary Password Generated"
        size="sm"
      >
        <p className="text-sm text-[#64748B] mb-3">
          Share this temporary password with the user.
        </p>
        <div className="bg-[#F5F7F8] border border-[#E2E8F0] rounded-lg p-3 font-mono text-base font-bold text-[#243047] text-center tracking-widest mb-4">
          {tempPassword}
        </div>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(tempPassword ?? '');
            toast.success('Copied to clipboard!');
          }}
          className="w-full py-2 text-sm font-medium bg-[#168447] text-white rounded-lg
            hover:bg-[#116638] transition-colors"
        >
          Copy to Clipboard
        </button>
      </Modal>
    </div>
  );
}
