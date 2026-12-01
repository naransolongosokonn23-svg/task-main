import { useState } from "react";
import type { Task } from "../types";

type Props = {
  onClose: () => void;
  onSave: (task: Omit<Task, "id">) => void;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const COLORS = ["#f59e0b", "#16a34a", "#111827", "#2563eb", "#dc2626", "#65a30d", "#1d4ed8"];

const STATUSES: Task["status"][] = ["To Do", "In Progress", "Complete", "Overdue"];
const PRIORITIES: Task["priority"][] = ["High", "Medium", "Low"];

// "2026-01-10" -> "10 Jan 2026"
function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
}

export default function TaskModal({ onClose, onSave }: Props) {
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<Task["status"]>("To Do");
  const [priority, setPriority] = useState<Task["priority"]>("Medium");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !project.trim() || !dueDate) {
      setError("Title, Project, Due Date-iig buglun.");
      return;
    }
    onSave({
      title: title.trim(),
      project: project.trim(),
      due: formatDate(dueDate),
      status,
      priority,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <h2>Create New Task</h2>

        <label>
          Task Title
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Design System Audit"
          />
        </label>

        <label>
          Project
          <input
            value={project}
            onChange={(e) => setProject(e.target.value)}
            placeholder="e.g. Amazon Dashboard"
          />
        </label>

        <label>
          Due Date
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </label>

        <div className="row">
          <label>
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Task["status"])}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label>
            Priority
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Task["priority"])}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Save Task
          </button>
        </div>
      </form>
    </div>
  );
}