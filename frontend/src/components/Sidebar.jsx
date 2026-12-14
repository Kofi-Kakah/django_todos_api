import { CheckSquare, LayoutDashboard, ListTodo, CircleCheck, Zap } from "lucide-react";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/tasks", label: "All tasks", icon: ListTodo },
  { to: "/active", label: "Active", icon: CheckSquare },
  { to: "/completed", label: "Completed", icon: CircleCheck },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Zap size={19} /></span><span>taskflow</span></div>
      <p className="nav-caption">WORKSPACE</p>
      <nav className="nav-list">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Icon size={18} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-note">
        <div className="note-icon"><CheckSquare size={18} /></div>
        <strong>One thing at a time.</strong>
        <p>Small steps lead to big progress.</p>
      </div>
      <div className="sidebar-footer">Personal workspace <span className="online-dot" /></div>
    </aside>
  );
}
