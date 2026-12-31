import { z } from 'zod';

// Nested user object used when creating a brand-new faculty User inline.
const facultyUserSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  lastName: z.string().min(1, 'Last name is required').trim(),
  email: z.string().email('Invalid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').optional(),
  gender: z.enum(['Male', 'Female', 'Other', '']).optional(),
  department: z.string().optional(),
  prefix: z.string().optional(),
  designation: z.string().optional(),
  joiningDate: z.string().optional(),
});

export const createFacultySchema = z.object({
  user: facultyUserSchema.optional(),
  userId: z.string().optional(),
  department: z.string().min(1, 'Department is required'),
  specialization: z.string().optional(),
  qualifications: z.array(z.string()).optional(),
  experience: z.number().optional(),
  isClassAdvisor: z.boolean().optional(),
  employeeId: z.string().optional(),
});

export const updateFacultySchema = z.object({
  department: z.string().optional(),
  specialization: z.string().optional(),
  qualifications: z.array(z.string()).optional(),
  experience: z.number().optional(),
  isClassAdvisor: z.boolean().optional(),
});

export const publicationSchema = z.object({
  title: z.string().min(1, 'Title is required').trim(),
  publicationType: z
    .enum(['article', 'book', 'conference', 'patent'])
    .optional()
    .default('article'),
  publicationDate: z.string().optional(),
  publisher: z.string().optional(),
  journalName: z.string().optional(),
  doi: z.string().optional(),
});
