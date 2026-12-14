import { CalendarDays, Check, Pencil, Trash2 } from "lucide-react";

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const due = task.due_date ? new Date(`${task.due_date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : null;
  return (
    <article className={`task-item ${task.completed ? "task-done" : ""}`}>
      <button className={`task-check ${task.completed ? "checked" : ""}`} onClick={() => onToggle(task)} aria-label={task.completed ? "Mark active" : "Mark completed"}>
        {task.completed && <Check size={14} strokeWidth={3} />}
      </button>
      <div className="task-content">
        <div className="task-title-row"><h3>{task.title}</h3><span className={`priority priority-${task.priority}`}>{task.priority}</span></div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">{due && <span><CalendarDays size={13} /> {due}</span>}<span className="task-created">Added {new Date(task.created_at).toLocaleDateString()}</span></div>
      </div>
      <div className="task-actions">
        <button className="icon-button" onClick={() => onEdit(task)} aria-label="Edit task"><Pencil size={16} /></button>
        <button className="icon-button delete-button" onClick={() => onDelete(task)} aria-label="Delete task"><Trash2 size={16} /></button>
      </div>
    </article>
  );
}
