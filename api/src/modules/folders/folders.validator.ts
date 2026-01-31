import { z } from 'zod';

export const createFolderSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  color: z.string().optional(),
  icon: z.string().max(50).optional(),
  description: z.string().max(500).optional(),
  teamId: z.string().optional(),
});

export const updateFolderSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  color: z.string().optional(),
  icon: z.string().max(50).optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  position: z.number().int().min(0).optional(),
});

export const reorderFoldersSchema = z.object({
  orders: z.array(
    z.object({
      id: z.string(),
      position: z.number().int().min(0),
    }),
  ),
});

export type CreateFolderDTO = z.infer<typeof createFolderSchema>;
export type UpdateFolderDTO = z.infer<typeof updateFolderSchema>;
export type ReorderFoldersDTO = z.infer<typeof reorderFoldersSchema>;
