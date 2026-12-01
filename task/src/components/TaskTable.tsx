import { useEffect, useState } from "react";
import type { Task } from "../types";

const cls = (s: string) => s.toLowerCase().replace(" ", "-");

// Project-iin ehnii ugeer logo toonoh (Amazon Dashboard -> amazon)
const BRANDS = [
  "amazon", "microsoft", "apple", "facebook", "netflix",
  "nvidia", "behance", "google", "grab", "lego",
];

function ProjectIcon({ project, color }: { project: string; color: string }) {
  const [failed, setFailed] = useState(false);
  const first = (project ?? "").trim().toLowerCase().split(/\s+/)[0];
  if (BRANDS.includes(first) && !failed) {
    return (
      <img
        className="brand"
        src={`https://cdn.simpleicons.org/${first}`}
        alt=""
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span className="dot" style={{ background: color }}>
      {project?.[0] ?? "•"}
    </span>
  );
}

type Props = {
  tasks: Task[];
  onDelete: (id: Task["id"]) => void;
};

export default function TaskTable({ tasks, onDelete }: Props) {
  const [openId, setOpenId] = useState<Task["id"] | null>(null);

  // Gadna darahad menu haagdana
  useEffect(() => {
    const close = () => setOpenId(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <table className="table">
      <thead>
        <tr>
          <th>Task Title</th>
          <th>Project</th>
          <th>Due Date</th>
          <th>Status</th>
          <th>Priority</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {tasks.map((t) => (
          <tr key={t.id}>
            <td>{t.title}</td>
            <td>
              <ProjectIcon project={t.project} color={t.color} />
              {t.project}
            </td>
            <td>{t.due}</td>
            <td>
              <span className={`badge ${cls(t.status)}`}>● {t.status}</span>
            </td>
            <td>
              <span className={`pill ${cls(t.priority)}`}>{t.priority}</span>
            </td>
            <td className="more">
              <button
                type="button"
                className="kebab"
                aria-label="Actions"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenId(openId === t.id ? null : t.id);
                }}
              >
                ⋮
              </button>
              {openId === t.id && (
                <div className="row-menu" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      setOpenId(null);
                      onDelete(t.id);
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}