export type Priority = 'none' | 'low' | 'medium' | 'high';

export interface User {
  id: string;
  phone: string;
  createdAt: string;
  isPro: boolean;
  proExpiresAt: string | null;
  role: 'user' | 'admin';
}

export interface Task {
  id: string;
  userId: string;
  listId: string;
  title: string;
  notes: string;
  dueAt: string | null;
  priority: Priority;
  completed: boolean;
  deletedAt: string | null;
  estimateMinutes: number | null;
  subtasks: Subtask[];
  updatedAt: string;
  createdAt: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  estimateMinutes: number | null;
}

export interface List {
  id: string;
  userId: string;
  name: string;
  color: string;
  updatedAt: string;
}

export interface AiUsage {
  userId: string;
  day: string; // YYYY-MM-DD in user tz simplified as UTC day for v0.1
  count: number;
}

export interface Session {
  token: string;
  userId: string;
  createdAt: string;
}
