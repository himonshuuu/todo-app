export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  avatar: string | null;
  bio: string | null;
  settings: UserSettings;
  timezone: string;
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string;
}

export interface UserSettings {
  emailNotificationOpted?: boolean;
  mobilePushNotificationOpted?: boolean;
  mobilePushNotificationToken?: string;
  [key: string]: any;
}

export interface UserPublic {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
}


export interface Folder {
  id: string;
  title: string;
  color: string;
  icon: string | null;
  description: string | null;
  position: number;
  userId: string;
  teamId: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    tasks: number;
  };
  tasks?: TaskSummary[];
}

export interface FolderSummary {
  id: string;
  title: string;
  color: string;
}

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED' | 'ARCHIVED';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  completed: boolean;
  completedAt: string | null;
  dueDate: string | null;
  startDate: string | null;
  reminder: string | null;
  tags: string[];
  position: number;
  folderId: string | null;
  createdById: string;
  assignedToId: string | null;
  teamId: string | null;
  parentTaskId: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: UserPublic;
  assignedTo?: UserPublic | null;
  folder?: FolderSummary | null;
  team?: TeamSummary | null;
  subTasks?: TaskSummary[];
  comments?: Comment[];
  _count?: {
    comments: number;
    subTasks: number;
  };
}

export interface TaskSummary {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  completed: boolean;
  dueDate: string | null;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  dueDate?: string;
  startDate?: string;
  reminder?: string;
  tags?: string[];
  folderId?: string;
  assignedToId?: string;
  teamId?: string;
  parentTaskId?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  status?: TaskStatus;
  completed?: boolean;
  dueDate?: string | null;
  startDate?: string | null;
  reminder?: string | null;
  tags?: string[];
  position?: number;
  folderId?: string | null;
  assignedToId?: string | null;
  teamId?: string | null;
}


export interface Team {
  id: string;
  name: string;
  color: string;
  description: string | null;
  avatar: string | null;
  isPublic: boolean;
  settings: Record<string, any>;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner?: UserPublic;
  members?: TeamMember[];
  _count?: {
    members: number;
    tasks: number;
    folders: number;
  };
  myRole?: string;
}

export interface TeamSummary {
  id: string;
  name: string;
}

export interface TeamStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  totalMembers: number;
  totalFolders: number;
  completionRate: number;
}


export type TeamRole = 'admin' | 'member' | 'viewer';

export interface TeamMember {
  id: string;
  userId: string;
  teamId: string;
  role: string;
  permissions: Record<string, any>;
  joinedAt: string;
  updatedAt: string;
  user?: UserPublic & { email?: string };
}


export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired';

export interface TeamInvitation {
  id: string;
  teamId: string;
  invitedById: string;
  invitedId: string | null;
  email: string | null;
  role: string;
  status: string;
  token: string;
  expiresAt: string;
  createdAt: string;
  respondedAt: string | null;
  team?: {
    id: string;
    name: string;
    color: string;
    avatar: string | null;
  };
  invitedBy?: UserPublic;
}


export interface Comment {
  id: string;
  content: string;
  taskId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  user?: UserPublic;
}

export interface Activity {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  changes: Record<string, any>;
  userId: string;
  taskId: string | null;
  teamId: string | null;
  createdAt: string;
  user?: UserPublic;
}


export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  userId: string;
  createdAt: string;
  readAt: string | null;
}


export interface PaginatedResponse<T> {
  total: number;
  hasMore: boolean;
  items: T[];
}

export interface SuccessResponse {
  success: boolean;
  message: string;
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
  statusCode: number;
}
