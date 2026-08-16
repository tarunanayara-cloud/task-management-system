import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().optional().nullable(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  assigned_to: z.string().uuid('Invalid user ID').optional().nullable(),
  due_date: z.string().optional().nullable().transform((val) => val === '' ? null : val),
});

export const updateTaskSchema = createTaskSchema.partial();