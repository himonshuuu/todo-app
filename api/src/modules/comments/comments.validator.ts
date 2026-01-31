import { z } from 'zod';

export const createCommentSchema = z.object({
    content: z.string().min(1, 'Content is required').max(5000),
    taskId: z.string().min(1, 'Task ID is required'),
});

export const updateCommentSchema = z.object({
    content: z.string().min(1).max(5000),
});

export type CreateCommentDTO = z.infer<typeof createCommentSchema>;
export type UpdateCommentDTO = z.infer<typeof updateCommentSchema>;
