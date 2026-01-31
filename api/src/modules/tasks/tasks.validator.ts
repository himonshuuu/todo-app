import { z } from 'zod';

export const createTaskSchema = z.object({
    title: z.string().min(1, 'Title is required').max(200),
    description: z.string().max(5000).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional().default('MEDIUM'),
    status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED', 'ARCHIVED']).optional().default('TODO'),
    dueDate: z.string().datetime().optional().nullable(),
    startDate: z.string().datetime().optional().nullable(),
    reminder: z.string().datetime().optional().nullable(),
    tags: z.array(z.string()).optional().default([]),
    folderId: z.string().optional().nullable(),
    assignedToId: z.string().optional().nullable(),
    teamId: z.string().optional().nullable(),
    parentTaskId: z.string().optional().nullable(),
});

export const updateTaskSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    description: z.string().max(5000).optional().nullable(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED', 'ARCHIVED']).optional(),
    completed: z.boolean().optional(),
    dueDate: z.string().datetime().optional().nullable(),
    startDate: z.string().datetime().optional().nullable(),
    reminder: z.string().datetime().optional().nullable(),
    tags: z.array(z.string()).optional(),
    position: z.number().int().min(0).optional(),
    folderId: z.string().optional().nullable(),
    assignedToId: z.string().optional().nullable(),
});

export const reorderTasksSchema = z.object({
    orders: z.array(
        z.object({
            id: z.string(),
            position: z.number().int().min(0),
            folderId: z.string().optional(),
        })
    ),
});

export type CreateTaskDTO = z.infer<typeof createTaskSchema>;
export type UpdateTaskDTO = z.infer<typeof updateTaskSchema>;
export type ReorderTasksDTO = z.infer<typeof reorderTasksSchema>;
