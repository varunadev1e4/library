import Modal from './Modal';
export default function ConfirmDialog({ isOpen,onClose,onConfirm,title,message,confirmLabel='Confirm',danger=false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <p style={{ color:'var(--text-secondary)',marginBottom:'1.5rem' }}>{message}</p>
      <div style={{ display:'flex',gap:'.75rem',justifyContent:'flex-end' }}>
        <button onClick={onClose} className="btn btn-secondary">Cancel</button>
        <button onClick={onConfirm} className={`btn ${danger?'btn-danger':'btn-primary'}`}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}
