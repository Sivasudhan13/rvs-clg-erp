import { z } from 'zod';

export const createUserSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Last name is required').trim(),
  email: z.string().email('Invalid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z
    .enum(['super_admin', 'admin', 'hod', 'faculty', 'student', 'staff'])
    .optional()
    .default('staff'),
  userType: z.enum(['admin', 'faculty', 'student', 'staff']).optional().default('staff'),
  prefix: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Other', '']).optional(),
  dateOfBirth: z.string().optional(),
  altMobile: z.string().optional(),
  employeeId: z.string().optional(),
  designation: z.string().optional(),
  department: z.string().optional(),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1).trim().optional(),
  middleName: z.string().optional(),
  lastName: z.string().min(1).trim().optional(),
  prefix: z.string().optional(),
  gender: z.enum(['Male', 'Female', 'Other', '']).optional(),
  dateOfBirth: z.string().optional(),
  altMobile: z.string().optional(),
  motherTongue: z.string().optional(),
  religion: z.string().optional(),
  caste: z.string().optional(),
  geoArea: z.string().optional(),
  employeeId: z.string().optional(),
  designation: z.string().optional(),
  department: z.string().optional(),
  joiningDate: z.string().optional(),
  employmentStatus: z
    .enum(['permanent', 'contract', 'temporary', 'resigned', ''])
    .optional(),
  experience: z.string().optional(),
  reportingManager: z.string().optional(),
  isLoginRequired: z.boolean().optional(),
  userType: z.enum(['admin', 'faculty', 'student', 'staff']).optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(['super_admin', 'admin', 'hod', 'faculty', 'student', 'staff']),
});
