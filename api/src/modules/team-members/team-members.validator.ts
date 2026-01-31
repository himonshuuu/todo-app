import { z } from 'zod';

export const addMemberSchema = z.object({
    userId: z.string().min(1, 'User ID is required'),
    role: z.enum(['admin', 'member', 'viewer']).optional().default('member'),
    permissions: z.record(z.string(), z.boolean()).optional(),
});

export const updateMemberSchema = z.object({
    role: z.enum(['admin', 'member', 'viewer']).optional(),
    permissions: z.record(z.string(), z.boolean()).optional(),
});

export type AddMemberDTO = z.infer<typeof addMemberSchema>;
export type UpdateMemberDTO = z.infer<typeof updateMemberSchema>;
