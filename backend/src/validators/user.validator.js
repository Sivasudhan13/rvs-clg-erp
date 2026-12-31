import { z } from 'zod';

export const createUserSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters').trim(),
  middleName: z.string().optional(),
  lastName: z.string().min(2, 'Last name must be at least 2 characters').trim(),
  email: z.string().email('Invalid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z
    .enum([
      'super_admin',
      'admin',
      'management',
      'principal',
      'vice_principal',
      'dean',
      'hod',
      'faculty',
      'academic_coordinator',
      'coe_admin',
      'accounts_admin',
      'admission_admin',
      'placement_officer',
      'training_officer',
      'librarian',
      'hr_admin',
      'inventory_admin',
      'lab_incharge',
      'student',
      'parent',
      'staff',
    ])
    .optional()
    .default('staff'),
  userType: z.enum(['admin', 'faculty', 'student', 'staff']).optional().default('staff'),
  isActive: z.boolean().optional(),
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
}).refine((data) => Object.values(data).some((v) => v !== undefined), {
  message: 'At least one field must be provided',
});

export const updateRoleSchema = z.object({
  role: z.enum(['super_admin', 'admin', 'hod', 'faculty', 'student', 'staff']),
});
