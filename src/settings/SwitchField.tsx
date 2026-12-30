import { type ReactNode, useId } from 'react';
import { InfoPopover } from './InfoPopover.tsx';

type SwitchFieldProps = {
  title: string;
  help: ReactNode;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
  isDisabled: boolean;
};

export function SwitchField({ title, help, isChecked, onChange, isDisabled }: SwitchFieldProps) {
  const id = useId();

  return (
    <div className="mb-4 flex items-center">
      <InfoPopover title={title}>{help}</InfoPopover>
      <label htmlFor={id} className="mr-auto pl-3 font-medium whitespace-nowrap">
        {title}
      </label>
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={isChecked}
        disabled={isDisabled}
        onChange={(event) => onChange(event.target.checked)}
        className="switch"
      />
    </div>
  );
}
