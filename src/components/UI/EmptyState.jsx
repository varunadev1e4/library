export default function EmptyState({ icon:Icon, title, description, action }) {
  return (
    <div className="empty-state animate-fade-in">
      {Icon && <Icon size={64}/>}
      <h3 style={{ fontFamily:'var(--font-display)',color:'var(--text-secondary)' }}>{title}</h3>
      {description && <p style={{ maxWidth:360 }}>{description}</p>}
      {action}
    </div>
  );
}
