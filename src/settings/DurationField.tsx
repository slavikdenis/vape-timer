import { type ReactNode, useId } from 'react';
import { formatDuration } from '../timer/phases.ts';
import { MinusIcon, PlusIcon } from '../ui/icons.tsx';
import { InfoPopover } from './InfoPopover.tsx';

const STEP = 5;

type DurationFieldProps = {
  title: string;
  help: ReactNode;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  isDisabled?: boolean;
  children?: ReactNode;
};

export function DurationField(props: DurationFieldProps) {
  const { title, help, value, min, max, onChange, isDisabled = false, children } = props;
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} className="mb-4 flex items-center">
      <InfoPopover title={title}>{help}</InfoPopover>
      <span id={labelId} className="mr-auto pl-3 font-medium whitespace-nowrap">
        {title}
      </span>
      {children}
      <div
        className={`flex h-10 w-[142px] items-center justify-between rounded-md border border-line px-[7px] max-[400px]:w-[126px] ${isDisabled ? 'opacity-40' : ''}`}
      >
        <button
          type="button"
          aria-label={`Decrease ${title}`}
          disabled={isDisabled || value - STEP < min}
          onClick={() => onChange(value - STEP)}
          className="step-button"
        >
          <MinusIcon className="size-3.5" />
        </button>
        <output aria-label={title}>{formatDuration(value)}</output>
        <button
          type="button"
          aria-label={`Increase ${title}`}
          disabled={isDisabled || value + STEP > max}
          onClick={() => onChange(value + STEP)}
          className="step-button"
        >
          <PlusIcon className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
