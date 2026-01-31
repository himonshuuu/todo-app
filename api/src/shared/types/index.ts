import type { Context, Middleware } from 'koa';

import type {
  Activity,
  Comment,
  Folder,
  Notification,
  Task,
  Team,
  TeamInvitation,
  TeamMember,
  User,
} from '@platform/database/client';

// Re-export Prisma types for convenience
export type {
  Activity,
  Comment,
  Folder,
  Notification,
  Task,
  Team,
  TeamInvitation,
  TeamMember,
  User,
};

// HTTP Context with authenticated user
export interface AuthenticatedContext extends Context {
  state: {
    user: User;
    teamRole?: string;
    teamPermissions?: string[];
  };
}

// Generic paginated response
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  hasMore: boolean;
  offset?: number;
  limit?: number;
}

// Health check status
export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  services: {
    database: ServiceHealth;
    cache: ServiceHealth;
  };
}

export interface ServiceHealth {
  status: 'up' | 'down' | 'degraded';
  latencyMs?: number;
  error?: string;
}

// Base DTO interfaces
export interface BaseDTO {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// User DTOs
export interface UserDTO {
  id: string;
  name: string;
  username: string;
  email?: string;
  avatar?: string;
}

export interface UserPublicDTO {
  id: string;
  name: string;
  username: string;
  avatar?: string;
}

// Team DTOs
export interface TeamDTO extends BaseDTO {
  name: string;
  color: string;
  description?: string;
  avatar?: string;
  isPublic: boolean;
  ownerId: string;
}

export interface TeamWithRoleDTO extends TeamDTO {
  myRole: string;
  owner: UserPublicDTO;
  _count: {
    members: number;
    tasks: number;
    folders: number;
  };
}

// Task DTOs
export interface TaskDTO extends BaseDTO {
  title: string;
  description?: string;
  priority: string;
  status: string;
  completed: boolean;
  completedAt?: Date;
  dueDate?: Date;
  startDate?: Date;
  tags: string[];
  position: number;
  folderId?: string;
  teamId?: string;
  createdById: string;
  assignedToId?: string;
}

// Folder DTOs
export interface FolderDTO extends BaseDTO {
  title: string;
  color: string;
  icon?: string;
  description?: string;
  position: number;
  userId: string;
  teamId?: string;
}

// Service interface pattern
export interface IService {
  readonly name: string;
}

// Repository interface pattern
export interface IRepository<T, CreateInput, UpdateInput> {
  findById(id: string): Promise<T | null>;
  create(data: CreateInput): Promise<T>;
  update(id: string, data: UpdateInput): Promise<T>;
  delete(id: string): Promise<void>;
}

// Middleware type alias
export type AppMiddleware = Middleware;
