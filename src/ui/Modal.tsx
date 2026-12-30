import { type ComponentProps, useEffect, useRef } from 'react';

type ModalProps = Omit<ComponentProps<'dialog'>, 'open' | 'onClose' | 'onClick'> & {
  isOpen: boolean;
  onClose: () => void;
};

/** The native dialog brings the focus trap, Escape and focus return. */
export function Modal({ isOpen, onClose, ...props }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (isOpen && !dialog?.open) dialog?.showModal();
    if (!isOpen) dialog?.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        const isBackdrop = event.target === event.currentTarget;
        if (isBackdrop) onClose();
      }}
      {...props}
    />
  );
}
