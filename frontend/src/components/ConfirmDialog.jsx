import Modal from './Modal';

export default function ConfirmDialog({ title, message, confirmLabel = 'Confirmar', onConfirm, onCancel, loading = false }) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onCancel} disabled={loading}>Cancelar</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <><span className="spinner" /> Aguarde...</> : confirmLabel}
          </button>
        </>
      }
    >
      <p style={{ margin: 0, color: 'var(--color-text)' }}>{message}</p>
    </Modal>
  );
}
