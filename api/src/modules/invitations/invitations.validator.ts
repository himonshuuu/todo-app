import { z } from 'zod';

export const createInvitationSchema = z.object({
    email: z.string().email('Invalid email format'),
    teamId: z.string().min(1, 'Team ID is required'),
    role: z.enum(['admin', 'member', 'viewer']).optional().default('member'),
    message: z.string().max(500).optional(),
});

export type CreateInvitationDTO = z.infer<typeof createInvitationSchema>;
