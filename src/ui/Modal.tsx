import { type ComponentProps, useEffect, useRef } from 'react';

type ModalProps = Omit<ComponentProps<'dialog'>, 'open' | 'onClose' | 'onCancel' | 'onClick'> & {
  isOpen: boolean;
  onClose: () => void;
};

/**
 * The native dialog brings the focus trap, Escape and focus return. A closed one is hidden at once
 * (only Chromium can delay that in CSS), so it stays open with `data-closing` until it has left.
 */
export function Modal({ isOpen, onClose, ...props }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (isOpen) {
      delete dialog.dataset.closing;
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;

    let isReopened = false;
    dialog.dataset.closing = '';
    void Promise.allSettled(dialog.getAnimations().map(({ finished }) => finished)).then(() => {
      if (isReopened) return;
      dialog.close();
      delete dialog.dataset.closing;
    });
    return () => {
      isReopened = true;
    };
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        const isBackdrop = event.target === event.currentTarget;
        if (isBackdrop) onClose();
      }}
      {...props}
    />
  );
}
