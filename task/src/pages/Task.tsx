import { useMemo, useState } from "react";
import { useTasks } from "../context/TasksContext";
import TaskModal from "../components/TaskModal";
import type { Task as TaskType } from "../types";

const COLUMNS: TaskType["status"][] = ["To Do", "In Progress", "Complete", "Overdue"];
// Overdue ni hugatsaagaar tootsoogdoh tul, gar-aar songoj bolohgui
const SELECTABLE = COLUMNS.filter((s) => s !== "Overdue");

const cls = (s: string) => s.toLowerCase().replace(" ", "-");

export default function Task() {
  const { tasks, addTask, moveTask } = useTasks();
  const [q, setQ] = useState("");
  const [showModal, setShowModal] = useState(false);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return tasks.filter((t) => (t.title + " " + t.project).toLowerCase().includes(term));
  }, [tasks, q]);

  return (
    <section className="page">
      <div className="page-head">
        <h1>Tasks</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Create New Task
        </button>
      </div>

      <div className="filters">
        <input
          placeholder="Search task / project"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="board">
        {COLUMNS.map((col) => {
          const items = filtered.filter((t) => t.status === col);
          return (
            <div className={`board-col col-${cls(col)}`} key={col}>
              <div className="board-col-head">
                <b>{col}</b>
                <span className="count">{items.length}</span>
              </div>

              {items.length === 0 && <p className="empty small">Hooson</p>}

              {items.map((t) => (
                <article className="task-card" key={t.id}>
                  <h4>{t.title}</h4>

                  <div className="task-card-project">
                    <span className="avatar sm" style={{ background: t.color }}>
                      {t.project?.[0] ?? "•"}
                    </span>
                    <span className="task-card-project-name">{t.project || "No project"}</span>
                  </div>

                  <div className="task-card-foot">
                    <small>{t.due || "No due date"}</small>
                    <span className={`prio prio-${t.priority.toLowerCase()}`}>{t.priority}</span>
                  </div>

                  <select
                    value={t.status}
                    onChange={(e) => moveTask(t.id, e.target.value as TaskType["status"])}
                  >
                    {/* Overdue task deer odoogiin status-iig haruulna, busad deer songoh bolomjgui */}
                    {(t.status === "Overdue" ? COLUMNS : SELECTABLE).map((s) => (
                      <option key={s} value={s} disabled={s === "Overdue"}>
                        {s}
                      </option>
                    ))}
                  </select>
                </article>
              ))}
            </div>
          );
        })}
      </div>

      {showModal && (
        <TaskModal
          onClose={() => setShowModal(false)}
          onSave={async (data) => {
            await addTask(data);
            setShowModal(false);
          }}
        />
      )}
    </section>
  );
}