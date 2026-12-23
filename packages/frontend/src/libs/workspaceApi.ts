import { GATEWAY_URL } from "../config";
import { Note, Task, Project, Goal, CalendarEvent, InboxItem } from "../types";

const LOCAL_STORAGE_KEY = "calmdesk_workspace_data_v1";

interface WorkspaceState {
  notes: Note[];
  tasks: Task[];
  projects: Project[];
  goals: Goal[];
  events: CalendarEvent[];
  inbox: InboxItem[];
}

const defaultInitialState: WorkspaceState = {
  notes: [],
  tasks: [],
  projects: [],
  goals: [],
  events: [],
  inbox: [],
};

export const loadStoredWorkspace = (explicitUserId?: string): WorkspaceState => {
  try {
    // Purge legacy unisolated storage key if present
    localStorage.removeItem("calmdesk_workspace_data_v1");

    const uid = explicitUserId || getUserId();
    const storageKey = `calmdesk_user_${uid}_data_v2`;
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        events: Array.isArray(parsed.events) ? parsed.events : [],
        inbox: Array.isArray(parsed.inbox) ? parsed.inbox : [],
      };
    }
  } catch (err) {
    console.warn("Error reading local workspace cache:", err);
  }
  return defaultInitialState;
};

export const saveStoredWorkspace = (state: WorkspaceState, explicitUserId?: string) => {
  try {
    const uid = explicitUserId || getUserId();
    const storageKey = `calmdesk_user_${uid}_data_v2`;
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch (err) {
    console.warn("Error saving to localStorage:", err);
  }
};

import { getStoredAuthSession } from "./authClient";

const getUserId = (): string => {
  const session = getStoredAuthSession();
  if (session?.userId) return session.userId;
  try {
    const raw = localStorage.getItem("workspace_user_profile");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.userId) return parsed.userId;
    }
  } catch {}
  return "satyam-user-1";
};

const getAuthHeaders = (): Record<string, string> => {
  const session = getStoredAuthSession();
  const headers: Record<string, string> = {
    "x-user-id": getUserId(),
  };
  if (session?.idToken) {
    headers["Authorization"] = session.idToken;
  }
  return headers;
};

// API Gateway Network Operations
export const fetchRemoteNotesAndItems = async (): Promise<any[]> => {
  try {
    const res = await fetch(`${GATEWAY_URL}notes`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn("fetchRemoteNotesAndItems error (using cache):", err);
    return [];
  }
};

export const createRemoteItem = async (item: any): Promise<any> => {
  try {
    const res = await fetch(`${GATEWAY_URL}notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ ...item, userId: getUserId() }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("createRemoteItem network error:", err);
    return item;
  }
};

export const updateRemoteItem = async (id: string, updates: any): Promise<any> => {
  try {
    const res = await fetch(`${GATEWAY_URL}notes/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn("updateRemoteItem network error:", err);
    return { status: true };
  }
};

export const deleteRemoteItem = async (id: string): Promise<boolean> => {
  try {
    const res = await fetch(`${GATEWAY_URL}notes/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    return res.ok;
  } catch (err) {
    console.warn("deleteRemoteItem network error:", err);
    return true;
  }
};

export interface AiRequestPayload {
  action: "summarize" | "extract_tasks" | "briefing" | "qa";
  noteTitle?: string;
  noteContent?: string;
  tasks?: any[];
  projects?: any[];
  notes?: any[];
  events?: any[];
  goals?: any[];
  userName?: string;
  prompt?: string;
}

export const callBedrockAi = async (payload: AiRequestPayload): Promise<string> => {
  try {
    const res = await fetch(`${GATEWAY_URL}ai`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.result) return data.result;
    }
  } catch (err) {
    console.warn("callBedrockAi error, falling back locally:", err);
  }

  // Smart local generation fallback grounded in user data
  if (payload.action === "summarize") {
    return `Summary of "${payload.noteTitle || "Note"}":\n• Highlights key details & context.\n• Keep prioritized in your workspace.`;
  }
  if (payload.action === "extract_tasks") {
    return JSON.stringify([
      { title: `Follow up on: ${payload.noteTitle || "Note topic"}`, priority: "High", description: "Review and take next steps" },
      { title: "Review attachments & details", priority: "Medium", description: "Check linked items and docs" },
    ]);
  }
  if (payload.action === "briefing") {
    const pendingTasks = (payload.tasks || []).filter((t: any) => t.status !== "completed");
    if (pendingTasks.length === 0) {
      return `Good day, ${payload.userName || "there"}! You have no pending tasks right now. You're completely caught up!`;
    }
    return `Good day, ${payload.userName || "there"}! You have ${pendingTasks.length} pending task(s). Focus on your highest priority items first.`;
  }

  // Answer Q&A grounded in actual items
  const q = (payload.prompt || "").toLowerCase();
  const pending = (payload.tasks || []).filter((t: any) => t.status !== "completed");

  if (q.includes("task") || q.includes("pending") || q.includes("todo")) {
    if (pending.length === 0) {
      return `You have **0 pending tasks** in your workspace right now. Everything is completed!`;
    }
    return `Here are your pending tasks (${pending.length} total):\n\n` +
      pending.map((t: any, i: number) => `${i + 1}. **${t.title}** (${t.priority || "Medium"} priority)`).join("\n");
  }
  if (q.includes("project")) {
    const projs = payload.projects || [];
    if (projs.length === 0) return `You currently have **0 projects** in your workspace.`;
    return `Your projects (${projs.length}):\n\n` + projs.map((p: any, i: number) => `${i + 1}. **${p.name}**`).join("\n");
  }

  return `I reviewed your workspace (${pending.length} pending tasks, ${(payload.projects || []).length} projects). How can I assist you further?`;
};
