import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  MdAccountBalance,
  MdAdminPanelSettings,
  MdBusinessCenter,
  MdCalendarMonth,
  MdEmail,
  MdFactCheck,
  MdFamilyRestroom,
  MdLock,
  MdPerson,
  MdSchool,
  MdVisibility,
  MdVisibilityOff,
  MdArrowForward,
  MdVerifiedUser,
} from 'react-icons/md';
import { useAuth } from '../../hooks/useAuth.js';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const PORTALS = [
  {
    id: 'admin',
    label: 'Admin & Management',
    subtitle: 'Masters, HR & Governance',
    icon: MdAdminPanelSettings,
    defaultEmail: 'admin@college.edu',
    defaultPassword: 'Admin@123',
    targetPath: '/dashboard',
    allowedRoles: ['super_admin', 'admin', 'management', 'principal', 'vice_principal', 'dean', 'hr_admin'],
  },
  {
    id: 'staff',
    label: 'Staff & Faculty',
    subtitle: 'Lesson Plan, Notes & Marks',
    icon: MdPerson,
    defaultEmail: 'anand.k@college.edu',
    defaultPassword: 'Faculty@123',
    targetPath: '/academics/faculty-dashboard',
    allowedRoles: ['hod', 'faculty', 'academic_coordinator', 'lab_incharge'],
  },
  {
    id: 'student',
    label: 'Student',
    subtitle: 'Marks, Assignments & Videos',
    icon: MdSchool,
    defaultEmail: 'arun.selvam@student.college.edu',
    defaultPassword: 'Student@123',
    targetPath: '/dashboard',
    allowedRoles: ['student'],
  },
  {
    id: 'parent',
    label: 'Parent',
    subtitle: 'Ward Progress & Notices',
    icon: MdFamilyRestroom,
    defaultEmail: 'parent.selvam@college.edu',
    defaultPassword: 'Parent@123',
    targetPath: '/dashboard',
    allowedRoles: ['parent'],
  },
  {
    id: 'attendance',
    label: 'Attendance',
    subtitle: 'Mark Faculty Period Hours',
    icon: MdFactCheck,
    defaultEmail: 'anand.k@college.edu',
    defaultPassword: 'Faculty@123',
    targetPath: '/academics/attendance',
    allowedRoles: ['super_admin', 'admin', 'hod', 'faculty'],
  },
  {
    id: 'timetable',
    label: 'Timetable & COE',
    subtitle: 'Auto Schedule & Exams',
    icon: MdCalendarMonth,
    defaultEmail: 'coe@college.edu',
    defaultPassword: 'Admin@123',
    targetPath: '/academics/timetable',
    allowedRoles: ['super_admin', 'admin', 'hod', 'coe_admin'],
  },
  {
    id: 'accounts',
    label: 'Admission & Accounts',
    subtitle: 'Admissions & Fee Ledger',
    icon: MdAccountBalance,
    defaultEmail: 'accounts@college.edu',
    defaultPassword: 'Admin@123',
    targetPath: '/dashboard',
    allowedRoles: ['super_admin', 'admin', 'admission_admin', 'accounts_admin'],
  },
  {
    id: 'placement',
    label: 'Placement & Campus',
    subtitle: 'Drives, Library & Assets',
    icon: MdBusinessCenter,
    defaultEmail: 'placement@college.edu',
    defaultPassword: 'Admin@123',
    targetPath: '/dashboard',
    allowedRoles: ['super_admin', 'admin', 'placement_officer', 'training_officer', 'librarian', 'inventory_admin'],
  },
];

const DEMO_LOGINS = [
  { key: 'admin', label: 'admin', email: 'admin@college.edu', password: 'Admin@123', portal: 'admin' },
  { key: 'principal', label: 'principal', email: 'principal@college.edu', password: 'Admin@123', portal: 'admin' },
  { key: 'hod', label: 'hod', email: 'hod.cse@college.edu', password: 'Faculty@123', portal: 'staff' },
  { key: 'faculty', label: 'faculty', email: 'anand.k@college.edu', password: 'Faculty@123', portal: 'staff' },
  { key: 'attendance', label: 'attendance', email: 'anand.k@college.edu', password: 'Faculty@123', portal: 'attendance' },
  { key: 'student', label: 'student', email: 'arun.selvam@student.college.edu', password: 'Student@123', portal: 'student' },
  { key: 'parent', label: 'parent', email: 'parent.selvam@college.edu', password: 'Parent@123', portal: 'parent' },
  { key: 'coe', label: 'coe', email: 'coe@college.edu', password: 'Admin@123', portal: 'timetable' },
  { key: 'admission', label: 'admission', email: 'admission@college.edu', password: 'Admin@123', portal: 'accounts' },
  { key: 'accounts', label: 'accounts', email: 'accounts@college.edu', password: 'Admin@123', portal: 'accounts' },
  { key: 'placement', label: 'placement', email: 'placement@college.edu', password: 'Admin@123', portal: 'placement' },
];

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, logout } = useAuth();
  const [selectedPortal, setSelectedPortal] = useState('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@college.edu',
      password: 'Admin@123',
    },
  });

  const handlePortalSelect = (portal) => {
    setSelectedPortal(portal.id);
    setValue('email', portal.defaultEmail, { shouldValidate: true });
    setValue('password', portal.defaultPassword, { shouldValidate: true });
    setServerError('');
  };

  const handleDemoFill = (demo) => {
    setSelectedPortal(demo.portal);
    setValue('email', demo.email, { shouldValidate: true });
    setValue('password', demo.password, { shouldValidate: true });
    setServerError('');
  };

  const onSubmit = async (data) => {
    setServerError('');
    try {
      const loggedInUser = await login(data);
      const portalObj = PORTALS.find((p) => p.id === selectedPortal);

      if (portalObj && !portalObj.allowedRoles.includes(loggedInUser?.role)) {
        await logout();
        setServerError(
          `Access denied for ${portalObj.label} portal. Your account role (${loggedInUser?.role}) does not belong to this portal.`
        );
        return;
      }

      localStorage.setItem('rvs_active_portal', selectedPortal);

      let destination = location.state?.from?.pathname;
      if (!destination) {
        if (
          selectedPortal === 'timetable' &&
          ['super_admin', 'admin', 'hod', 'coe_admin'].includes(loggedInUser?.role)
        ) {
          destination = loggedInUser?.role === 'coe_admin' ? '/coe' : '/academics/timetable';
        } else if (
          selectedPortal === 'attendance' &&
          ['super_admin', 'admin', 'hod', 'faculty'].includes(loggedInUser?.role)
        ) {
          destination = '/academics/attendance';
        } else if (loggedInUser?.role === 'admission_admin') {
          destination = '/admissions';
        } else if (loggedInUser?.role === 'accounts_admin') {
          destination = '/accounts/fee-ledger';
        } else if (loggedInUser?.role === 'placement_officer' || loggedInUser?.role === 'training_officer') {
          destination = '/placement';
        } else if (loggedInUser?.role === 'student' || loggedInUser?.role === 'parent') {
          destination = '/dashboard';
        } else if (loggedInUser?.role === 'faculty' || loggedInUser?.role === 'hod') {
          destination = '/academics/faculty-dashboard';
        } else {
          destination = portalObj?.targetPath || '/dashboard';
        }
      }
      navigate(destination, { replace: true });
    } catch (err) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('deactivated')) {
        setServerError('Your account has been deactivated. Please contact the administrator.');
      } else if (err?.status === 401) {
        setServerError('Invalid email or password. Please try again.');
      } else {
        setServerError(msg || 'Unable to connect to the server. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FAF9F6]">
      {/* Left Brand Panel */}
      <div
        className="lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-[#E2E8F0]"
        style={{
          backgroundColor: '#EDF5F0',
          backgroundImage:
            'linear-gradient(to right, rgba(22, 132, 71, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(22, 132, 71, 0.06) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      >
        {/* Top Brand Badge */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white border border-[#168447]/20 shadow-sm flex items-center justify-center">
            <MdSchool className="text-2xl text-[#168447]" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-wider text-[#243047] uppercase">
              RVS COLLEGE ERP
            </div>
            <div className="text-xs text-[#64748B]">
              Integrated Campus & Academic Suite
            </div>
          </div>
        </div>

        {/* Center Hero */}
        <div className="my-10 lg:my-0 max-w-lg">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#1E293B] leading-tight tracking-tight">
            One platform from admission to graduation.
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#475569] leading-relaxed">
            Plan, execute, monitor, and manage academics across departments, batches, and
            semesters — with automated timetable generation, faculty resources, and student portals.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm text-[#334155]">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#168447]" />
              Administration & Masters
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#168447]" />
              Staff Lesson Plans & Videos
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#168447]" />
              Student Marks & Assignments
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#168447]" />
              Auto Timetable Generator
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#168447]" />
              Attendance & COE Results
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#168447]" />
              Department & Faculty Workload
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-xs text-[#64748B]">
          RVS College of Engineering · Role-governed workspace · v2.0
        </div>
      </div>

      {/* Right Portal Selector & Login Panel */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-bold text-[#1E293B]">Choose your portal</h2>
          <p className="text-xs text-[#64748B] mt-1">
            1. Select a portal · 2. Click a demo login or enter credentials · 3. Click Sign in
          </p>

          {/* Portal Selector Grid */}
          <div className="grid grid-cols-2 gap-2.5 mt-5">
            {PORTALS.map((portal) => {
              const Icon = portal.icon;
              const isActive = selectedPortal === portal.id;
              return (
                <button
                  key={portal.id}
                  type="button"
                  onClick={() => handlePortalSelect(portal)}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all ${
                    isActive
                      ? 'bg-[#168447]/8 border-[#168447] shadow-sm ring-1 ring-[#168447]/30'
                      : 'bg-white border-[#E2E8F0] hover:border-[#168447]/50 hover:bg-[#F8FAFC]'
                  }`}
                >
                  <Icon
                    className={`text-lg mt-0.5 shrink-0 ${
                      isActive ? 'text-[#168447]' : 'text-[#64748B]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-semibold truncate ${
                        isActive ? 'text-[#168447]' : 'text-[#243047]'
                      }`}
                    >
                      {portal.label}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">{portal.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E2E8F0]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#FAF9F6] px-3 text-[11px] font-medium tracking-wider text-[#64748B] uppercase">
                Sign in with credentials
              </span>
            </div>
          </div>

          {serverError && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg px-3 py-2.5">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
            {/* Email / User ID */}
            <div>
              <label className="block text-xs font-medium text-[#243047] mb-1">
                Email / User ID
              </label>
              <div className="relative">
                <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] text-base" />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="Click a demo login below or type email..."
                  {...register('email')}
                  className={`w-full pl-9 pr-3 py-2.5 text-sm border rounded-lg bg-white text-[#243047] placeholder-[#94A3B8]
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
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-[#243047]">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-[#168447] hover:text-[#116638] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B] text-base" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className={`w-full pl-9 pr-10 py-2.5 text-sm border rounded-lg bg-white text-[#243047] placeholder-[#94A3B8]
                    focus:outline-none focus:ring-2 focus:ring-[#168447]/30 focus:border-[#168447]
                    ${errors.password ? 'border-red-400' : 'border-[#E2E8F0]'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#243047]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <MdVisibilityOff className="text-lg" />
                  ) : (
                    <MdVisibility className="text-lg" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Demo Logins Box */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#475569] mb-2">
                <MdVerifiedUser className="text-[#168447] text-sm" />
                <span>Demo logins (click to fill):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_LOGINS.map((demo) => (
                  <button
                    key={demo.key}
                    type="button"
                    onClick={() => handleDemoFill(demo)}
                    className="px-2.5 py-1 text-xs font-medium rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]
                      hover:border-[#168447] hover:text-[#168447] hover:bg-[#168447]/5 transition-colors"
                  >
                    {demo.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-[#168447] hover:bg-[#116638] disabled:bg-[#168447]/60
                text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2
                focus:outline-none focus:ring-2 focus:ring-[#168447]/50"
            >
              <span>{isSubmitting ? 'Signing in…' : 'Sign in'}</span>
              {!isSubmitting && <MdArrowForward className="text-base" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
