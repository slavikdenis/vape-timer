import { type ReactNode, useEffect, useRef } from 'react';
import { CloseIcon, InfoIcon } from './icons.tsx';

type ToastProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  action?: ReactNode;
};

export function Toast({ title, children, onClose, action }: ToastProps) {
  const ref = useRef<HTMLDivElement>(null);

  // a popover sits in the top layer, so an open settings drawer cannot cover it
  useEffect(() => ref.current?.showPopover(), []);

  return (
    <div ref={ref} popover="manual" role="status" className="toast">
      <InfoIcon className="mt-0.5 size-5 shrink-0 rounded-full bg-info text-page" />
      <div className="grow">
        <p className="font-bold">{title}</p>
        <p>{children}</p>
        {action}
      </div>
      <button type="button" aria-label="Close message" onClick={onClose} className="icon-button size-6">
        <CloseIcon className="size-2.5" />
      </button>
    </div>
  );
}
