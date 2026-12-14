import { useEffect, useState } from "react";
import { X } from "lucide-react";

const emptyForm = { title: "", description: "", priority: "medium", due_date: "" };

export default function TaskForm({ open, onClose, onSave, task, saving }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (open) {
      setForm(task ? {
        title: task.title,
        description: task.description || "",
        priority: task.priority,
        due_date: task.due_date || "",
      } : emptyForm);
    }
  }, [open, task]);

  if (!open) return null;

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    const ok = await onSave({ ...form, due_date: form.due_date || null });
    if (ok) onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-head">
          <div><p className="eyebrow">{task ? "UPDATE TASK" : "NEW TASK"}</p><h2>{task ? "Edit task" : "Create a task"}</h2></div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <label>Task title<input autoFocus name="title" value={form.title} onChange={change} placeholder="What needs to get done?" maxLength="200" required /></label>
        <label>Description <span className="optional">(optional)</span><textarea name="description" value={form.description} onChange={change} placeholder="Add some details..." rows="3" /></label>
        <div className="form-grid">
          <label>Priority<select name="priority" value={form.priority} onChange={change}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
          <label>Due date<input type="date" name="due_date" value={form.due_date} onChange={change} /></label>
        </div>
        <div className="modal-actions"><button type="button" className="button button-ghost" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? "Saving..." : task ? "Save changes" : "Create task"}</button></div>
      </form>
    </div>
  );
}
