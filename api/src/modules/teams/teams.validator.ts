import { z } from 'zod';

export const createTeamSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  color: z.string().optional(),
  description: z.string().max(500).optional(),
  avatar: z.string().url().optional(),
  isPublic: z.boolean().optional(),
});

export const updateTeamSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  description: z.string().max(500).optional().nullable(),
  avatar: z.string().url().optional().nullable(),
  isPublic: z.boolean().optional(),
  settings: z.record(z.string(), z.unknown()).optional(),
});

export type CreateTeamDTO = z.infer<typeof createTeamSchema>;
export type UpdateTeamDTO = z.infer<typeof updateTeamSchema>;
