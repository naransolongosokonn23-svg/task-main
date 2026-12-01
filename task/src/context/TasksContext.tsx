import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "./AuthContext";
import type { Priority, Status, Task } from "../types";

type TasksCtx = {
  tasks: Task[];
  addTask: (data: Omit<Task, "id">) => Promise<void>;
  moveTask: (id: Task["id"], status: Task["status"]) => Promise<void>;
  removeTask: (id: Task["id"]) => Promise<void>;
};

// Backend-iin task (Prisma/TypeORM entity)
type ApiTask = {
  id: number;
  title: string;
  description?: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  priority: "LOW" | "MEDIUM" | "HIGH";
  dueDate?: string | null;
};

const STATUS_FROM_API: Record<ApiTask["status"], Status> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Complete",
};
// "Overdue" ni backend-d baihgui, hugatsaa hetersneer tootsoodog
const STATUS_TO_API: Record<Status, ApiTask["status"] | null> = {
  "To Do": "TODO",
  "In Progress": "IN_PROGRESS",
  Complete: "DONE",
  Overdue: null,
};
const PRIORITY_FROM_API: Record<ApiTask["priority"], Priority> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};
const PRIORITY_TO_API: Record<Priority, ApiTask["priority"]> = {
  Low: "LOW",
  Medium: "MEDIUM",
  High: "HIGH",
};

// Brand-iin ongo (project-iin ehnii ugeer)
const BRAND_COLORS: Record<string, string> = {
  amazon: "#f59e0b",
  microsoft: "#0ea5e9",
  apple: "#111827",
  facebook: "#2563eb",
  netflix: "#dc2626",
  nvidia: "#65a30d",
  behance: "#1d4ed8",
  google: "#ef4444",
  grab: "#16a34a",
  lego: "#e11d48",
};

// Brand-gui project-uudad ongiin jagsaalt
const FALLBACK_COLORS = [
  "#2563eb", "#7c3aed", "#db2777", "#ea580c", "#0d9488",
  "#4f46e5", "#ca8a04", "#0891b2", "#9333ea", "#475569",
];

function colorFor(text: string) {
  const key = text.trim().toLowerCase();
  const first = key.split(/\s+/)[0];
  if (BRAND_COLORS[first]) return BRAND_COLORS[first];

  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACK_COLORS[h % FALLBACK_COLORS.length];
}

function formatDue(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// "2026-12-05" esvel "28 Nov 2026" helbert -> ISO
function toIso(due: string) {
  if (!due) return undefined;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(due) ? new Date(`${due}T00:00:00.000Z`) : new Date(due);
  return isNaN(d.getTime()) ? undefined : d.toISOString();
}

function fromApi(t: ApiTask): Task {
  const overdue = t.status !== "DONE" && !!t.dueDate && new Date(t.dueDate).getTime() < Date.now();
  const project = t.description ?? "";
  return {
    id: t.id,
    title: t.title,
    project,
    color: colorFor(project || t.title),
    due: formatDue(t.dueDate),
    status: overdue ? "Overdue" : STATUS_FROM_API[t.status],
    priority: PRIORITY_FROM_API[t.priority],
  };
}

const TasksContext = createContext<TasksCtx | null>(null);

export function TasksProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);

  const load = useCallback(async () => {
    const res = await api.get("/tasks");
    const raw: ApiTask[] = Array.isArray(res.data)
      ? res.data
      : (res.data.items ?? res.data.data ?? []);
    setTasks(raw.map(fromApi));
  }, []);

  // Nevtersen uyd (esvel hereglegch soligdohod) DB-ees dahin unshina
  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }
    load().catch((err) => console.error(getErrorMessage(err)));
  }, [user, load]);

  const addTask = async (data: Omit<Task, "id">) => {
    try {
      const body: Record<string, unknown> = {
        title: data.title,
        priority: PRIORITY_TO_API[data.priority],
      };
      if (data.project) body.description = data.project; // project -> description
      const dueDate = toIso(data.due);
      if (dueDate) body.dueDate = dueDate;

      const res = await api.post<ApiTask>("/tasks", body);

      // Anhnii status TODO. Uur status songoson bol daraa ni solino
      const wanted = STATUS_TO_API[data.status];
      if (wanted && wanted !== "TODO") {
        await api.patch(`/tasks/${res.data.id}/status`, { status: wanted });
      }
      await load();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const moveTask = async (id: Task["id"], status: Task["status"]) => {
    const apiStatus = STATUS_TO_API[status];
    if (!apiStatus) return;
    try {
      await api.patch(`/tasks/${id}/status`, { status: apiStatus });
      await load();
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const removeTask = async (id: Task["id"]) => {
    await api.delete(`/tasks/${id}`); // aldaa garval MyTasks-iin modal deer haragdana
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <TasksContext.Provider value={{ tasks, addTask, moveTask, removeTask }}>
      {children}
    </TasksContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used inside TasksProvider");
  return ctx;
}