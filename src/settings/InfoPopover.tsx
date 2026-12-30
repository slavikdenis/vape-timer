import { type ReactNode, useId } from 'react';
import { CircleButton } from '../ui/CircleButton.tsx';
import { CloseIcon, InfoIcon } from '../ui/icons.tsx';

type InfoPopoverProps = { title: string; children: ReactNode };

export function InfoPopover({ title, children }: InfoPopoverProps) {
  const id = useId();

  return (
    <>
      <CircleButton
        aria-label={`About ${title}`}
        popoverTarget={id}
        className="size-7.5 border-2 border-brand"
      >
        <InfoIcon className="size-6" />
      </CircleButton>
      <div id={id} popover="auto" className="info-popover">
        <div className="flex items-center justify-between border-b border-line px-3 py-2">
          {title}
          <button
            type="button"
            aria-label="Close help"
            popoverTarget={id}
            popoverTargetAction="hide"
            className="icon-button size-6"
          >
            <CloseIcon className="size-2.5" />
          </button>
        </div>
        <p className="px-3 py-2 text-sm text-ink/70">{children}</p>
      </div>
    </>
  );
}

export const Highlight = ({ children }: { children: ReactNode }) => (
  <span className="rounded-md bg-brand-soft/16 px-2 py-0.5 font-medium text-brand-soft">{children}</span>
);
