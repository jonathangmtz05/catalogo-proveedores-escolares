import { Button, Modal } from './ui/index.js';

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      labelledBy="confirm-dialog-title"
      describedBy="confirm-dialog-description"
      onClose={onCancel}
      busy={busy}
    >
      <h2 id="confirm-dialog-title">{title}</h2>
      <p id="confirm-dialog-description">{description}</p>
      <div className="modal__actions">
        <Button variant="ghost" onClick={onCancel} disabled={busy} data-autofocus>
          {cancelLabel}
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={busy}>
          {busy ? 'Procesando...' : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
