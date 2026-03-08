export interface Task {
  id?: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  dueDate?: Date | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
  assignedTo?: string;
  tags?: string[];
}

export enum TaskStatus {
  TODO = 0,
  IN_PROGRESS = 1,
  DONE = 2
}

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  statusCode: number;
}