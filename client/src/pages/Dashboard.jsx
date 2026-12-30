import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  SlidersHorizontal,
  LogOut,
  Layers3,
  LayoutDashboard,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MoreHorizontal,
  X,
  Trash2,
  ArrowUpRight,
  Circle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const cols = [
    { id: "todo", label: "To do", color: "slate" },
    { id: "progress", label: "In progress", color: "blue" },
    { id: "done", label: "Done", color: "green" },
  ],
  empty = { title: "", description: "", priority: "Medium", dueDate: "" };
export default function Dashboard() {
  const { user, token, logout } = useAuth();
  const [tasks, setTasks] = useState([]),
    [search, setSearch] = useState(""),
    [priority, setPriority] = useState("All"),
    [modal, setModal] = useState(false),
    [editing, setEditing] = useState(null),
    [form, setForm] = useState(empty),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [toast, setToast] = useState(""),
    [dragged, setDragged] = useState(null);
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
  const request = useCallback(
    async (path, opt = {}) => {
      const r = await fetch(`${API}${path}`, {
          ...opt,
          headers: { ...headers, ...opt.headers },
        }),
        d = await r.json().catch(() => ({}));
      if (!r.ok) throw Error(d.message || "Request failed");
      return d;
    },
    [token],
  );
  const load = useCallback(async () => {
    try {
      setTasks((await request("/tasks")).tasks);
    } catch (e) {
      setError(e.message);
    }
  }, [request]);
  useEffect(() => {
    load();
  }, [load]);
  const visible = useMemo(
    () =>
      tasks.filter(
        (t) =>
          (priority === "All" || t.priority === priority) &&
          `${t.title} ${t.description}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [tasks, priority, search],
  );
  const stats = {
    total: tasks.length,
    active: tasks.filter((t) => t.status !== "done").length,
    done: tasks.filter((t) => t.status === "done").length,
  };
  function newTask() {
    setEditing(null);
    setForm(empty);
    setError("");
    setModal(true);
  }
  function editTask(t) {
    setEditing(t);
    setForm({
      title: t.title,
      description: t.description || "",
      priority: t.priority,
      dueDate: t.dueDate ? t.dueDate.slice(0, 10) : "",
    });
    setError("");
    setModal(true);
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const d = await request(editing ? `/tasks/${editing._id}` : "/tasks", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(form),
      });
      setTasks((p) =>
        editing
          ? p.map((t) => (t._id === d.task._id ? d.task : t))
          : [d.task, ...p],
      );
      setModal(false);
      notify(editing ? "Task updated" : "Task created");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  function notify(s) {
    setToast(s);
    setTimeout(() => setToast(""), 2300);
  }
  async function move(id, status) {
    const old = tasks;
    setTasks((p) => p.map((t) => (t._id === id ? { ...t, status } : t)));
    try {
      const d = await request(`/tasks/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setTasks((p) => p.map((t) => (t._id === id ? d.task : t)));
    } catch (e) {
      setTasks(old);
      notify(e.message);
    }
  }
  async function del(id) {
    if (!confirm("Delete this task permanently?")) return;
    try {
      await request(`/tasks/${id}`, { method: "DELETE" });
      setTasks((p) => p.filter((t) => t._id !== id));
      notify("Task deleted");
    } catch (e) {
      notify(e.message);
    }
  }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Layers3 />
          </span>{" "}
          taskflow
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <div className="side-link active">
          <LayoutDashboard size={17} /> Overview
        </div>
        <div className="side-link">
          <CalendarDays size={17} /> My tasks
        </div>
        <div className="side-bottom">
          <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="user-meta">
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>
          <button className="icon-button" title="Log out" onClick={logout}>
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>
              Good work starts here <span className="wave">✦</span>
            </h1>
          </div>
          <div className="top-actions">
            <span className="user-pill">{user?.name}</span>
            <button className="primary" onClick={newTask}>
              <Plus size={17} /> New task
            </button>
          </div>
        </header>
        <section className="welcome-row">
          <div>
            <h2>Your project board</h2>
            <p className="muted">
              A clear view of what needs doing and what’s moving.
            </p>
          </div>
          <div className="board-tag">
            <span /> Personal workspace
          </div>
        </section>
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <Layers3 />
            </div>
            <span>Total tasks</span>
            <strong>{stats.total}</strong>
            <small>Across your workspace</small>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock3 />
            </div>
            <span>Active tasks</span>
            <strong>{stats.active}</strong>
            <small>Work still in motion</small>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle2 />
            </div>
            <span>Completed</span>
            <strong>{stats.done}</strong>
            <small>Tasks checked off</small>
          </div>
        </section>
        <section className="board-toolbar">
          <div>
            <h2>My board</h2>
            <span className="task-count">{visible.length} tasks</span>
          </div>
          <div className="filters">
            <div className="search-box">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks…"
              />
            </div>
            <div className="select-wrap">
              <SlidersHorizontal size={15} />
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option>All</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>
        </section>
        {error && !modal && <div className="error inline-error">{error}</div>}
        <section className="kanban">
          {cols.map((c) => (
            <div
              className="kanban-column"
              key={c.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragged) move(dragged, c.id);
                setDragged(null);
              }}
            >
              <div className="column-heading">
                <div className={`column-dot ${c.color}`} />
                <h3>{c.label}</h3>
                <span>{visible.filter((t) => t.status === c.id).length}</span>
                <button className="tiny-icon" onClick={newTask}>
                  <Plus size={16} />
                </button>
              </div>
              <div className="task-stack">
                {visible
                  .filter((t) => t.status === c.id)
                  .map((t) => (
                    <article
                      className="task-card"
                      key={t._id}
                      draggable
                      onDragStart={() => setDragged(t._id)}
                      onDragEnd={() => setDragged(null)}
                    >
                      <div className="task-card-top">
                        <span
                          className={`priority ${t.priority.toLowerCase()}`}
                        >
                          {t.priority} priority
                        </span>
                        <button
                          className="tiny-icon"
                          onClick={() => editTask(t)}
                        >
                          <MoreHorizontal size={17} />
                        </button>
                      </div>
                      <h4>{t.title}</h4>
                      {t.description && <p>{t.description}</p>}
                      <div className="task-card-foot">
                        <span className="due">
                          <CalendarDays size={13} />
                          {t.dueDate
                            ? new Date(t.dueDate).toLocaleDateString()
                            : "No due date"}
                        </span>
                        <div className="task-actions">
                          <button title="Edit" onClick={() => editTask(t)}>
                            <ArrowUpRight size={14} />
                          </button>
                          {user?.role === "admin" && (
                            <button title="Delete" onClick={() => del(t._id)}>
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                {visible.filter((t) => t.status === c.id).length === 0 && (
                  <div className="empty-column">
                    <Circle size={17} />
                    Drop a task here
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>
        <footer className="footer-note">
          Made for focused work <span>•</span> Drag cards between columns to
          update progress
        </footer>
      </main>
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(false);
          }}
        >
          <form className="task-modal" onSubmit={save}>
            <div className="modal-head">
              <div>
                <p className="eyebrow">
                  {editing ? "UPDATE DETAILS" : "ADD TO YOUR BOARD"}
                </p>
                <h2>{editing ? "Edit task" : "Create a task"}</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setModal(false)}
              >
                <X />
              </button>
            </div>
            <label>
              Task title
              <input
                autoFocus
                required
                maxLength="120"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="What needs to get done?"
              />
            </label>
            <label>
              Description
              <textarea
                rows="3"
                maxLength="1000"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Add a little context…"
              />
            </label>
            <div className="form-grid">
              <label>
                Priority
                <select
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value })
                  }
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>
              <label>
                Due date
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) =>
                    setForm({ ...form, dueDate: e.target.value })
                  }
                />
              </label>
            </div>
            {editing && (
              <label>
                Status
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value })
                  }
                >
                  <option value="todo">To do</option>
                  <option value="progress">In progress</option>
                  <option value="done">Done</option>
                </select>
              </label>
            )}
            {error && <div className="error">{error}</div>}
            <div className="modal-actions">
              <button
                type="button"
                className="secondary"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button className="primary" disabled={busy}>
                {busy ? "Saving…" : editing ? "Save changes" : "Create task"}
              </button>
            </div>
          </form>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
