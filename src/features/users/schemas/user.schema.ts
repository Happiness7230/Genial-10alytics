import { z } from 'zod';

export const userRoleSchema = z.enum(['owner', 'admin', 'member', 'viewer']);
export const userStatusSchema = z.enum(['active', 'invited', 'suspended']);

export const userSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  role: userRoleSchema,
  status: userStatusSchema,
  department: z.string().trim().max(80).default('Engineering'),
  lastActiveAt: z.string(),
  createdAt: z.string(),
});

export const paginatedUsersSchema = z.object({
  items: z.array(userSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
});

export const createUserInputSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  role: userRoleSchema,
  department: z.string().trim().min(1).max(80).default('Engineering'),
});

export const updateUserInputSchema = createUserInputSchema.partial().extend({
  status: userStatusSchema.optional(),
});

export type UserRecord = z.infer<typeof userSchema>;
export type PaginatedUsers = z.infer<typeof paginatedUsersSchema>;
export type CreateUserInput = z.infer<typeof createUserInputSchema>;
export type UpdateUserInput = z.infer<typeof updateUserInputSchema>;
