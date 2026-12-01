import { useMemo, useState } from "react";
import type { Task } from "../types";
import StatCards from "../components/StatCards";
import TaskTable from "../components/TaskTable";
import TaskModal from "../components/TaskModal";
import { useTasks } from "../context/TasksContext";

const PAGE_SIZES = [10, 20, 50];
const STATUSES = ["All", "To Do", "In Progress", "Complete", "Overdue"];
const PRIORITIES = ["All", "High", "Medium", "Low"];

export default function MyTasks() {
  const { tasks: list, addTask, removeTask } = useTasks();
  const [showModal, setShowModal] = useState(false);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  // Ustgah
  const [deleteId, setDeleteId] = useState<Task["id"] | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return list.filter(
      (t) =>
        (status === "All" || t.status === status) &&
        (priority === "All" || t.priority === priority) &&
        (t.title + " " + t.project).toLowerCase().includes(term),
    );
  }, [list, q, status, priority]);

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, totalPages);
  const pageItems = visible.slice((current - 1) * pageSize, current * pageSize);

  const handleSave = async (data: Omit<Task, "id">) => {
    await addTask(data);
    setStatus("All");
    setPriority("All");
    setQ("");
    setPage(1);
    setShowModal(false);
  };

  const closeDelete = () => {
    setDeleteId(null);
    setDeleteError("");
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      setDeleting(true);
      setDeleteError("");
      await removeTask(deleteId);
      closeDelete();
    } catch {
      setDeleteError("Ustgaj chadsangui");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="page">
      <div className="page-head">
        <h1>My Tasks</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Create New Task
        </button>
      </div>

      <div className="filters">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "All Status" : s}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => {
            setPriority(e.target.value);
            setPage(1);
          }}
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p === "All" ? "All Priority" : p}
            </option>
          ))}
        </select>
        <input
          placeholder="Search task / project"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <StatCards tasks={list} />

      {pageItems.length > 0 ? (
        <TaskTable tasks={pageItems} onDelete={(id) => setDeleteId(id)} />
      ) : (
        <p className="empty">Task oldsongui.</p>
      )}

      <footer className="pager">
        <button disabled={current === 1} onClick={() => setPage(current - 1)}>
          ‹
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            className={n === current ? "active" : ""}
            onClick={() => setPage(n)}
          >
            {n}
          </button>
        ))}
        <button
          disabled={current === totalPages}
          onClick={() => setPage(current + 1)}
        >
          ›
        </button>
        <em>Total {visible.length} Data</em>
        <select
          className="page-size"
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(1);
          }}
        >
          {PAGE_SIZES.map((n) => (
            <option key={n} value={n}>
              Show {n} Data
            </option>
          ))}
        </select>
      </footer>

      {showModal && (
        <TaskModal onClose={() => setShowModal(false)} onSave={handleSave} />
      )}

      {deleteId !== null && (
        <div className="modal-backdrop" onClick={closeDelete}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Task ustgah uu?</h2>
            <p>Ene task-iig ustgasnii daraa butsaaj olhgui.</p>
            {deleteError && <div className="form-error">{deleteError}</div>}
            <div className="modal-actions">
              <button type="button" onClick={closeDelete}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}