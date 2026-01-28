export type Status = 'todo' | 'in-progress' | 'review' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  name: string;
  avatar: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  assignee?: User;
  dueDate?: string;
  tags: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
  status: 'active' | 'completed' | 'archived';
}

export interface ColumnType {
  id: Status;
  title: string;
  color: string;
}