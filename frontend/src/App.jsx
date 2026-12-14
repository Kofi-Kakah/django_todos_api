import { useCallback, useEffect, useMemo, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Plus, Search, ListTodo, CircleCheck, Clock3, TrendingUp, RefreshCw } from "lucide-react";
import Sidebar from "./components/Sidebar";
import TaskForm from "./components/TaskForm";
import TaskItem from "./components/TaskItem";
import StatCard from "./components/StatCard";
import { todoApi } from "./services/todoApi";

function App() {
  const location = useLocation();
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, high_priority: 0, completion_rate: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const page = location.pathname;
  const pageInfo = useMemo(() => {
    if (page === "/active") return { title: "Active tasks", subtitle: "Keep moving forward.", completed: false };
    if (page === "/completed") return { title: "Completed tasks", subtitle: "Look at everything you've accomplished.", completed: true };
    if (page === "/tasks") return { title: "All tasks", subtitle: "Everything you need to get done." };
    return { title: "Good day. Let's get things done.", subtitle: "Here's your productivity at a glance." };
  }, [page]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (pageInfo.completed !== undefined) params.completed = pageInfo.completed;
      if (search.trim()) params.search = search.trim();
      if (priority !== "all") params.priority = priority;
      const [todoResponse, statsResponse] = await Promise.all([todoApi.list(params), todoApi.stats()]);
      setTodos(todoResponse.data.results || todoResponse.data);
      setStats(statsResponse.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not connect to the API. Check that Django is running.");
    } finally {
      setLoading(false);
    }
  }, [pageInfo.completed, search, priority]);

  useEffect(() => { loadData(); }, [loadData]);

  const saveTask = async (data) => {
    setSaving(true);
    setError("");
    try {
      if (editing) await todoApi.update(editing.id, data);
      else await todoApi.create(data);
      setEditing(null);
      await loadData();
      return true;
    } catch (err) {
      setError(err.response?.data ? JSON.stringify(err.response.data) : "Unable to save task.");
      return false;
    } finally { setSaving(false); }
  };

  const toggleTask = async (task) => {
    try { await todoApi.update(task.id, { completed: !task.completed }); await loadData(); }
    catch { setError("Could not update task status."); }
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    try { await todoApi.remove(task.id); await loadData(); }
    catch { setError("Could not delete task."); }
  };

  const openCreate = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (task) => { setEditing(task); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditing(null); };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{page === "/" ? "Overview" : pageInfo.title}</strong></div>
          <div className="topbar-right"><span className="today-label">{new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span><div className="avatar">U</div></div>
        </header>
        <div className="page-content">
          <section className="welcome-row">
            <div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p><h1>{pageInfo.title}</h1><p className="page-subtitle">{pageInfo.subtitle}</p></div>
            <button className="button button-primary" onClick={openCreate}><Plus size={18} /> Add task</button>
          </section>

          {page === "/" && <section className="stats-grid">
            <StatCard label="Total tasks" value={stats.total} detail="All your tasks" icon={ListTodo} tone="violet" />
            <StatCard label="Completed" value={stats.completed} detail="Tasks finished" icon={CircleCheck} tone="green" />
            <StatCard label="In progress" value={stats.pending} detail="Still on your list" icon={Clock3} tone="blue" />
            <StatCard label="High priority" value={stats.high_priority} detail="Pending high priority" icon={TrendingUp} tone="orange" />
          </section>}

          {page === "/" && <section className="progress-panel"><div className="progress-copy"><div><p className="eyebrow">YOUR PROGRESS</p><h2>You're making progress</h2></div><strong>{stats.completion_rate}%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: `${stats.completion_rate}%` }} /></div><p className="progress-caption">{stats.completed} of {stats.total} tasks completed</p></section>}

          <section className="tasks-section">
            <div className="section-heading"><div><h2>{page === "/" ? "Your tasks" : "Tasks"}</h2><p>{todos.length} {todos.length === 1 ? "task" : "tasks"} shown</p></div><button className="icon-button refresh-button" onClick={loadData} aria-label="Refresh"><RefreshCw size={17} /></button></div>
            <div className="toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..." /></div><select className="filter-select" value={priority} onChange={(e) => setPriority(e.target.value)}><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select></div>
            {error && <div className="error-banner">{error}</div>}
            {loading ? <div className="loading-state">Loading your tasks...</div> : todos.length ? <div className="task-list">{todos.map((task) => <TaskItem key={task.id} task={task} onToggle={toggleTask} onEdit={openEdit} onDelete={deleteTask} />)}</div> : <div className="empty-state"><div className="empty-icon"><ListTodo size={25} /></div><h3>No tasks found</h3><p>{search || priority !== "all" ? "Try changing your search or filters." : "Add a task to get your productivity started."}</p>{!search && priority === "all" && <button className="button button-primary" onClick={openCreate}><Plus size={17} /> Create your first task</button>}</div>}
          </section>
          <footer className="page-footer">Made for focused work <span>·</span> Taskflow</footer>
        </div>
      </main>
      <TaskForm open={modalOpen} onClose={closeModal} onSave={saveTask} task={editing} saving={saving} />
    </div>
  );
}

export default App;
