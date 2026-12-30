import { type ReactNode, useId } from 'react';
import { InfoPopover } from './InfoPopover.tsx';

type SwitchFieldProps = {
  title: string;
  help: ReactNode;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
  isSupported: boolean;
};

export function SwitchField({ title, help, isChecked, onChange, isSupported }: SwitchFieldProps) {
  const id = useId();
  const noteId = useId();

  return (
    <div className="mb-4 flex items-center">
      <InfoPopover title={title}>{help}</InfoPopover>
      <div className="mr-auto pl-3">
        <label htmlFor={id} className="font-medium whitespace-nowrap">
          {title}
        </label>
        {!isSupported && (
          <p id={noteId} className="text-xs text-ink/60">
            Not supported by this browser
          </p>
        )}
      </div>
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
