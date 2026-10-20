import { z } from 'zod';

export const createDepartmentSchema = z.object({
  name: z.string().min(1, 'Department name is required').trim(),
  code: z.string().min(1, 'Department code is required').trim().toUpperCase(),
  description: z.string().optional(),
  head: z.string().optional(),
});

export const updateDepartmentSchema = z.object({
  name: z.string().min(1).trim().optional(),
  code: z.string().min(1).trim().toUpperCase().optional(),
  description: z.string().optional(),
  head: z.string().optional(),
});
