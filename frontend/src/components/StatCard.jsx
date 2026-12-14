export default function StatCard({ label, value, detail, icon: Icon, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={19} /></div>
      <p>{label}</p><strong>{value}</strong><span>{detail}</span>
    </div>
  );
}
