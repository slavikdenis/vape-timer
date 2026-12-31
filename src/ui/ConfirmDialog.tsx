import { Modal } from './Modal.tsx';

type ConfirmDialogProps = {
  isOpen: boolean;
  title: string;
  text: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export const ConfirmDialog = (props: ConfirmDialogProps) => {
  const { isOpen, title, text, cancelLabel, confirmLabel, onCancel, onConfirm } = props;
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      role="alertdialog"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      className="alert"
    >
      <div className="p-6">
        <h2 id="confirm-title" className="text-xl font-medium tracking-tight">
          {title}
        </h2>
        <p id="confirm-text" className="mt-2 text-ink/75">
          {text}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="quiet-button">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} className="solid-button">
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};
