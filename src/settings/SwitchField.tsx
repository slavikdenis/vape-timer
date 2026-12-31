import { type ReactNode, useId } from 'react';

type SwitchFieldProps = {
  title: string;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
  isSupported?: boolean;
  /** Shown between the title and the switch. */
  children?: ReactNode;
};

export function SwitchField({ title, isChecked, onChange, isSupported = true, children }: SwitchFieldProps) {
  const id = useId();
  const noteId = useId();

  return (
    <div className="flex min-h-14.5 items-center gap-3">
      <div className="mr-auto">
        <label htmlFor={id} className={isSupported ? 'cursor-pointer' : ''}>
          {title}
        </label>
        {!isSupported && (
          <p id={noteId} className="text-xs text-ink/60">
            Not supported by this browser
          </p>
        )}
      </div>
      {children}
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={isSupported && isChecked}
        disabled={!isSupported}
        aria-describedby={isSupported ? undefined : noteId}
        onChange={(event) => onChange(event.target.checked)}
        className="switch"
      />
    </div>
  );
}
