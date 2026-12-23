export type Priority = "High" | "Medium" | "Low";
export type TaskStatus = "in_progress" | "todo" | "completed";
export type ProjectStatus = "all" | "started" | "approval" | "discrepancy" | "completed";

export interface Note {
  noteId: string;
  title: string;
  content: string;
  attachment?: string;
  tags?: string[];
  type?: "note";
  createdAt: string;
  updatedAt?: string;
  projectId?: string;
  isPinned?: boolean;
}

export interface Task {
  noteId: string;
  title: string;
  description?: string;
  priority: Priority;
  status: TaskStatus;
  dueDate?: string;
  projectId?: string;
  type: "task";
  createdAt: string;
  updatedAt?: string;
}

export interface Project {
  noteId: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  deadline?: string;
  status: "started" | "approval" | "discrepancy" | "completed";
  type: "project";
  createdAt: string;
}

export interface Goal {
  noteId: string;
  title: string;
  category: "Career" | "Training" | "Mind" | "Wealth" | "Personal";
  progress: number;
  deadline?: string;
  nextStep?: string;
  type: "goal";
  createdAt: string;
}

export interface CalendarEvent {
  noteId: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startTime?: string;
  endTime?: string;
  category: "meeting" | "event" | "reminder";
  type: "event";
  createdAt: string;
}

export interface InboxItem {
  id: string;
  content: string;
  createdAt: string;
}
