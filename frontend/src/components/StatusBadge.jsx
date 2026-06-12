const CLASS = {
  PENDENTE: 'badge-pendente',
  APROVADO: 'badge-aprovado',
  CANCELADO: 'badge-cancelado',
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${CLASS[status] ?? ''}`}>{status}</span>;
}
