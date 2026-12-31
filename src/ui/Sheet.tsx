import { type ReactNode, useId } from 'react';
import { Aurora } from '../background/Aurora.tsx';
import { Modal } from './Modal.tsx';
import { SheetHandle } from './SheetHandle.tsx';
import { CloseIcon } from './icons.tsx';

type SheetProps = {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  hasAurora: boolean;
  children: ReactNode;
  footer?: ReactNode;
};

/**
 * A sheet at the bottom of a narrow screen, a centered modal on a wide one. The aurora continues
 * inside; the other backgrounds are too lively to read on.
 */
export function Sheet({ title, isOpen, onClose, hasAurora, children, footer }: SheetProps) {
  const titleId = useId();

  return (
    <Modal isOpen={isOpen} onClose={onClose} aria-labelledby={titleId} className="sheet">
      {hasAurora && <Aurora />}
      <SheetHandle onClose={onClose} />
      <header className="flex items-center justify-between px-6 pt-6 pb-1 max-[400px]:px-4">
        <h2 id={titleId} className="text-2xl font-medium tracking-tight">
          {title}
        </h2>
        <button
          type="button"
          aria-label={`Close ${title.toLowerCase()}`}
          onClick={onClose}
          className="round-button"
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
