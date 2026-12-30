import { type ReactNode, useId } from 'react';
import { Modal } from './Modal.tsx';
import { SheetHandle } from './SheetHandle.tsx';
import { CloseIcon } from './icons.tsx';

type SheetProps = {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

/** A sheet at the bottom of a narrow screen, a centered modal on a wide one. */
export function Sheet({ title, isOpen, onClose, children, footer }: SheetProps) {
  const titleId = useId();

  return (
    <Modal isOpen={isOpen} onClose={onClose} aria-labelledby={titleId} className="sheet">
      <SheetHandle onClose={onClose} />
      <header className="flex items-center justify-between border-b border-line px-6 py-4 max-[400px]:px-4">
        <h2 id={titleId} className="text-xl/7.5 font-semibold">
          {title}
        </h2>
        <button
          type="button"
          aria-label={`Close ${title.toLowerCase()}`}
          onClick={onClose}
          className="icon-button size-8"
        >
          <CloseIcon className="size-3" />
        </button>
      </header>

      <div data-scroll className="grow overflow-y-auto px-6 py-2 max-[400px]:px-4">
        {children}
      </div>

      <footer className="sheet-footer">{footer}</footer>
    </Modal>
  );
}
