import { MinusIcon, PlusIcon } from './icons.tsx';

type StepperProps = {
  label: string;
  /** What is shown between the buttons. */
  value: string;
  /** `null` where the limit is reached. */
  less: { label: string; onClick: (() => void) | null };
  more: { label: string; onClick: (() => void) | null };
};

export const Stepper = ({ label, value, less, more }: StepperProps) => (
  <span className="flex items-center gap-1 rounded-full bg-white/7 p-[3px]">
    <button
      type="button"
      aria-label={less.label}
      disabled={!less.onClick}
      onClick={less.onClick ?? undefined}
      className="round-button"
    >
      <MinusIcon className="size-3" />
    </button>
    <output aria-label={label} className="min-w-14 text-center tabular-nums">
      {value}
    </output>
    <button
      type="button"
      aria-label={more.label}
      disabled={!more.onClick}
      onClick={more.onClick ?? undefined}
      className="round-button"
    >
      <PlusIcon className="size-3" />
    </button>
  </span>
);
