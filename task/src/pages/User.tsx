import { useEffect, useMemo, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

type Role = "ADMIN" | "USER";
type ApiUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
};

const PAGE_SIZE = 10;
const ROLES: Role[] = ["ADMIN", "USER"];
const COLORS = ["#2563eb", "#7c3aed", "#db2777", "#ea580c", "#0d9488", "#4f46e5", "#ca8a04", "#0891b2"];

function colorFor(text: string) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

function formatDate(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default function Users() {
  const { user: me } = useAuth();
  const isAdmin = me?.role === "ADMIN";

  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [page, setPage] = useState(1);

  // Role uurchluh batalgaajuulalt
  const [pending, setPending] = useState<{ user: ApiUser; role: Role } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    api
      .get("/users")
      .then((res) => {
        const raw: ApiUser[] = Array.isArray(res.data)
          ? res.data
          : (res.data.items ?? res.data.data ?? []);
        setUsers(raw);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const stats = useMemo(
    () => ({
      total: users.length,
      admin: users.filter((u) => u.role === "ADMIN").length,
      user: users.filter((u) => u.role === "USER").length,
    }),
    [users],
  );

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    return users.filter(
      (u) =>
        (roleFilter === "All" || u.role === roleFilter) &&
        (u.name + " " + u.email).toLowerCase().includes(term),
    );
  }, [users, q, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pageItems = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const closePending = () => {
    setPending(null);
    setSaveError("");
  };

  const confirmRole = async () => {
    if (!pending) return;
    try {
      setSaving(true);
      setSaveError("");
      await api.patch(`/users/${pending.user.id}/role`, { role: pending.role });
      setUsers((prev) =>
        prev.map((u) => (u.id === pending.user.id ? { ...u, role: pending.role } : u)),
      );
      closePending();
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return (
      <section className="page">
        <div className="page-head">
          <h1>Users</h1>
        </div>
        <p className="empty">Ene huudas zuvhun ADMIN erhtei hereglegchid neegdene.</p>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="page-head">
        <h1>Users</h1>
      </div>

      <div className="filters">
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Role</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <input
          placeholder="Search name / email"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div className="user-stats">
        <div className="user-stat">
          <span>Total</span>
          <b>{stats.total}</b>
        </div>
        <div className="user-stat">
          <span>Admin</span>
          <b>{stats.admin}</b>
        </div>
        <div className="user-stat">
          <span>User</span>
          <b>{stats.user}</b>
        </div>
      </div>

      {loading && <p className="empty">Achaallaj bna...</p>}
      {error && <div className="form-error">{error}</div>}

      {!loading && !error && (
        <>
          {pageItems.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Change role</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((u) => {
                  const isMe = u.id === me?.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="user-cell">
                          <span className="user-avatar" style={{ background: colorFor(u.name) }}>
                            {u.name?.[0]?.toUpperCase() ?? "?"}
                          </span>
                          <span>
                            {u.name}
                            {isMe && <em className="you">(ta)</em>}
                          </span>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-badge role-${u.role.toLowerCase()}`}>{u.role}</span>
                      </td>
                      <td>{formatDate(u.createdAt)}</td>
                      <td>
                        <select
                          className="role-select"
                          value={u.role}
                          disabled={isMe}
                          title={isMe ? "Oorin erhee uurchluhgui" : ""}
                          onChange={(e) => setPending({ user: u, role: e.target.value as Role })}
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <p className="empty">Hereglegch oldsongui.</p>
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
            <button disabled={current === totalPages} onClick={() => setPage(current + 1)}>
              ›
            </button>
            <em>Total {visible.length} Data</em>
          </footer>
        </>
      )}

      {pending && (
        <div className="modal-backdrop" onClick={closePending}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Erh uurchluh uu?</h2>
            <p>
              <b>{pending.user.name}</b> ({pending.user.email})-iin erhiig{" "}
              <b>{pending.user.role}</b>-oos <b>{pending.role}</b> bolgoh uu?
            </p>
            {saveError && <div className="form-error">{saveError}</div>}
            <div className="modal-actions">
              <button type="button" onClick={closePending}>
                Cancel
              </button>
              <button type="submit" onClick={confirmRole} disabled={saving}>
                {saving ? "Saving..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}