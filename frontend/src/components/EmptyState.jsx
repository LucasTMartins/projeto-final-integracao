export default function EmptyState({ icon = '📭', message, hint }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <p><strong>{message}</strong></p>
      {hint && <p className="empty-hint">{hint}</p>}
    </div>
  );
}
