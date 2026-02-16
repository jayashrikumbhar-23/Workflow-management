import { User } from './user.model';

export type WorkflowPriority = 'Low' | 'Medium' | 'High';
export type WorkflowStatus = 'Draft' | 'In Review' | 'Approved' | 'Rejected';

export interface Workflow {
  id: number;
  name: string;
  priority: WorkflowPriority;
  status: WorkflowStatus;
  assignedUserIds: number[];
  assignedUsers?: User[];
  dueDate: string;
  createdAt: string;
  completedAt: string | null;
}

export interface WorkflowFilters {
  status?: WorkflowStatus | 'All';
  assignedUserId?: number | 'All';
  fromDate?: string | null;
  toDate?: string | null;
  search?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

