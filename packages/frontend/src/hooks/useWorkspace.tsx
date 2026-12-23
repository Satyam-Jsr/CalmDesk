import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Note, Task, Project, Goal, CalendarEvent, InboxItem, Priority, TaskStatus } from "../types";
import {
  loadStoredWorkspace,
  saveStoredWorkspace,
  fetchRemoteNotesAndItems,
  createRemoteItem,
  updateRemoteItem,
  deleteRemoteItem,
  callBedrockAi,
} from "../libs/workspaceApi";
import { getStoredAuthSession } from "../libs/authClient";

interface WorkspaceContextType {
  notes: Note[];
  tasks: Task[];
  projects: Project[];
  goals: Goal[];
  events: CalendarEvent[];
  inbox: InboxItem[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  // Tasks
  addTask: (task: Omit<Task, "noteId" | "createdAt" | "type">) => Promise<Task>;
  updateTaskStatus: (taskId: string, status: TaskStatus) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  // Notes
  addNote: (note: Omit<Note, "noteId" | "createdAt" | "type">) => Promise<Note>;
  updateNote: (noteId: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;
  // Projects
  addProject: (project: Omit<Project, "noteId" | "createdAt" | "type">) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<void>;
  // Goals
  addGoal: (goal: Omit<Goal, "noteId" | "createdAt" | "type">) => Promise<Goal>;
  updateGoalProgress: (goalId: string, progress: number) => Promise<void>;
  deleteGoal: (goalId: string) => Promise<void>;
  // Events
  addEvent: (event: Omit<CalendarEvent, "noteId" | "createdAt" | "type">) => Promise<CalendarEvent>;
  deleteEvent: (eventId: string) => Promise<void>;
  // Inbox
  addInboxItem: (content: string) => void;
  deleteInboxItem: (id: string) => void;
  // AI
  aiBriefing: string;
  generateBriefing: () => Promise<string>;
  askAi: (prompt: string, noteTitle?: string, noteContent?: string) => Promise<string>;
  // User Profile & Account
  user: { name: string; email: string; userId: string; role: string };
  updateUserProfile: (name: string, email: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

export const WorkspaceProvider = ({ children }: { children: ReactNode }) => {
  const getInitialUser = () => {
    const session = getStoredAuthSession();
    if (session) {
      return {
        name: session.name || session.email.split("@")[0],
        email: session.email,
        userId: session.userId,
        role: "Workspace Owner",
      };
    }
    return {
      name: "Satyam",
      email: "satyam@workspace.aws",
      userId: "default-user",
      role: "Workspace Owner",
    };
  };

  const [user, setUser] = useState(getInitialUser);
  const initial = loadStoredWorkspace(user.userId);
  const [notes, setNotes] = useState<Note[]>(initial.notes);
  const [tasks, setTasks] = useState<Task[]>(initial.tasks);
  const [projects, setProjects] = useState<Project[]>(initial.projects);
  const [goals, setGoals] = useState<Goal[]>(initial.goals);
  const [events, setEvents] = useState<CalendarEvent[]>(initial.events);
  const [inbox, setInbox] = useState<InboxItem[]>(initial.inbox);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      const session = getStoredAuthSession();
      if (session) {
        setUser({
          name: session.name || session.email.split("@")[0],
          email: session.email,
          userId: session.userId,
          role: "Workspace Owner",
        });
      }
    } catch {}
  }, []);

  const updateUserProfile = (name: string, email: string) => {
    const updated = { ...user, name, email };
    setUser(updated);
    try {
      localStorage.setItem("workspace_user_profile", JSON.stringify(updated));
    } catch {}
  };

  // Dynamic AI Briefing matching actual user task state
  const highPriorityTasks = tasks.filter((t) => t.priority === "High" && t.status !== "completed");
  const pendingTasks = tasks.filter((t) => t.status !== "completed");

  const [aiBriefingOverride, setAiBriefingOverride] = useState<string | null>(null);

  const aiBriefing = aiBriefingOverride || (
    tasks.length === 0 && notes.length === 0
      ? `Welcome, ${user.name}! Your workspace is clear. Create your first task, organize a project, or write a note.`
      : highPriorityTasks.length > 0
      ? `Good day, ${user.name}! You have ${highPriorityTasks.length} high-priority task${highPriorityTasks.length > 1 ? "s" : ""} in your workspace. Complete your core milestones first, then review pending notes.`
      : pendingTasks.length > 0
      ? `Good day, ${user.name}! You have ${pendingTasks.length} task${pendingTasks.length > 1 ? "s" : ""} in progress. You are on track for today!`
      : `Great work, ${user.name}! All tasks in your workspace are completed. Explore your notes or set new milestones.`
  );

  // Sync to per-user localStorage
  useEffect(() => {
    if (user.userId) {
      saveStoredWorkspace({ notes, tasks, projects, goals, events, inbox }, user.userId);
    }
  }, [notes, tasks, projects, goals, events, inbox, user.userId]);

  // Initial remote fetch
  const refreshData = async () => {
    setIsLoading(true);
    try {
      const remoteItems = await fetchRemoteNotesAndItems();
      const fetchedNotes: Note[] = [];
      const fetchedTasks: Task[] = [];
      const fetchedProjects: Project[] = [];
      const fetchedGoals: Goal[] = [];
      const fetchedEvents: CalendarEvent[] = [];

      for (const item of remoteItems) {
        if (item.type === "task") {
          fetchedTasks.push(item as Task);
        } else if (item.type === "project") {
          fetchedProjects.push(item as Project);
        } else if (item.type === "goal") {
          fetchedGoals.push(item as Goal);
        } else if (item.type === "event") {
          fetchedEvents.push(item as CalendarEvent);
        } else {
          fetchedNotes.push(item as Note);
        }
      }

      setNotes(fetchedNotes);
      setTasks(fetchedTasks);
      setProjects(fetchedProjects);
      setGoals(fetchedGoals);
      setEvents(fetchedEvents);
    } catch (e) {
      console.warn("Could not load from API, keeping current state:", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, [user.userId]);

  // Tasks
  const addTask = async (taskData: Omit<Task, "noteId" | "createdAt" | "type">): Promise<Task> => {
    const newTask: Task = {
      ...taskData,
      noteId: `task-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type: "task",
      createdAt: Date.now().toString(),
    };
    setTasks((prev) => [newTask, ...prev]);
    await createRemoteItem(newTask);
    return newTask;
  };

  const updateTaskStatus = async (taskId: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t.noteId === taskId ? { ...t, status, updatedAt: Date.now().toString() } : t))
    );
    await updateRemoteItem(taskId, { status, updatedAt: Date.now().toString() });
  };

  const deleteTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.noteId !== taskId));
    await deleteRemoteItem(taskId);
  };

  // Notes
  const addNote = async (noteData: Omit<Note, "noteId" | "createdAt" | "type">): Promise<Note> => {
    const newNote: Note = {
      ...noteData,
      noteId: `note-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type: "note",
      createdAt: Date.now().toString(),
      updatedAt: Date.now().toString(),
    };
    setNotes((prev) => [newNote, ...prev]);
    await createRemoteItem(newNote);
    return newNote;
  };

  const updateNote = async (noteId: string, updates: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((n) => (n.noteId === noteId ? { ...n, ...updates, updatedAt: Date.now().toString() } : n))
    );
    await updateRemoteItem(noteId, updates);
  };

  const deleteNote = async (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.noteId !== noteId));
    await deleteRemoteItem(noteId);
  };

  // Projects
  const addProject = async (projData: Omit<Project, "noteId" | "createdAt" | "type">): Promise<Project> => {
    const newProj: Project = {
      ...projData,
      noteId: `proj-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type: "project",
      createdAt: Date.now().toString(),
    };
    setProjects((prev) => [newProj, ...prev]);
    await createRemoteItem(newProj);
    return newProj;
  };

  const deleteProject = async (projectId: string) => {
    setProjects((prev) => prev.filter((p) => p.noteId !== projectId));
    await deleteRemoteItem(projectId);
  };

  // Goals
  const addGoal = async (goalData: Omit<Goal, "noteId" | "createdAt" | "type">): Promise<Goal> => {
    const newGoal: Goal = {
      ...goalData,
      noteId: `goal-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type: "goal",
      createdAt: Date.now().toString(),
    };
    setGoals((prev) => [newGoal, ...prev]);
    await createRemoteItem(newGoal);
    return newGoal;
  };

  const updateGoalProgress = async (goalId: string, progress: number) => {
    const clamped = Math.min(100, Math.max(0, progress));
    setGoals((prev) => prev.map((g) => (g.noteId === goalId ? { ...g, progress: clamped } : g)));
    await updateRemoteItem(goalId, { progress: clamped });
  };

  const deleteGoal = async (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.noteId !== goalId));
    await deleteRemoteItem(goalId);
  };

  // Events
  const addEvent = async (eventData: Omit<CalendarEvent, "noteId" | "createdAt" | "type">): Promise<CalendarEvent> => {
    const newEvent: CalendarEvent = {
      ...eventData,
      noteId: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type: "event",
      createdAt: Date.now().toString(),
    };
    setEvents((prev) => [newEvent, ...prev]);
    await createRemoteItem(newEvent);
    return newEvent;
  };

  const deleteEvent = async (eventId: string) => {
    setEvents((prev) => prev.filter((e) => e.noteId !== eventId));
    await deleteRemoteItem(eventId);
  };

  // Inbox
  const addInboxItem = (content: string) => {
    if (!content.trim()) return;
    const item: InboxItem = {
      id: `inbox-${Date.now()}`,
      content,
      createdAt: Date.now().toString(),
    };
    setInbox((prev) => [item, ...prev]);
  };

  const deleteInboxItem = (id: string) => {
    setInbox((prev) => prev.filter((i) => i.id !== id));
  };

  // AI Briefing & Chat
  const generateBriefing = async (): Promise<string> => {
    try {
      const summary = await callBedrockAi({
        action: "briefing",
        userName: user.name,
        tasks: tasks.map((t) => ({
          title: t.title,
          priority: t.priority,
          status: t.status,
          dueDate: t.dueDate,
        })),
        events: events.map((e) => ({
          title: e.title,
          date: e.date,
          startTime: e.startTime,
        })),
      });
      setAiBriefingOverride(summary);
      return summary;
    } catch (e) {
      return aiBriefing;
    }
  };

  const askAi = async (prompt: string, noteTitle?: string, noteContent?: string): Promise<string> => {
    return await callBedrockAi({
      action: "qa",
      prompt,
      noteTitle,
      noteContent,
      userName: user.name,
      tasks: tasks.map((t) => ({
        title: t.title,
        priority: t.priority,
        status: t.status,
        dueDate: t.dueDate,
        description: t.description,
        projectId: t.projectId,
      })),
      projects: projects.map((p) => ({
        name: p.name,
        status: p.status,
        deadline: p.deadline,
        description: p.description,
      })),
      notes: notes.map((n) => ({
        title: n.title,
        content: n.content,
        tags: n.tags,
        attachment: n.attachment,
      })),
      events: events.map((e) => ({
        title: e.title,
        date: e.date,
        startTime: e.startTime,
        endTime: e.endTime,
        category: e.category,
      })),
      goals: goals.map((g) => ({
        title: g.title,
        category: g.category,
        progress: g.progress,
        nextStep: g.nextStep,
      })),
    });
  };

  return (
    <WorkspaceContext.Provider
      value={{
        notes,
        tasks,
        projects,
        goals,
        events,
        inbox,
        searchQuery,
        setSearchQuery,
        isLoading,
        refreshData,
        addTask,
        updateTaskStatus,
        deleteTask,
        addNote,
        updateNote,
        deleteNote,
        addProject,
        deleteProject,
        addGoal,
        updateGoalProgress,
        deleteGoal,
        addEvent,
        deleteEvent,
        addInboxItem,
        deleteInboxItem,
        aiBriefing,
        generateBriefing,
        askAi,
        user,
        updateUserProfile,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
};
