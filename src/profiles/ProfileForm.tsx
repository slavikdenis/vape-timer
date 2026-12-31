import { useState } from 'react';
import { Stepper } from '../ui/Stepper.tsx';
import { type Profile, LIMITS } from './profiles.ts';

const STEP = 5;
const FIRST_TEMPERATURE = 180;

type ProfileFormProps = {
  profile: Profile;
  onSave: (profile: Profile) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

export function ProfileForm({ profile, onSave, onCancel, onDelete }: ProfileFormProps) {
  const [draft, setDraft] = useState(profile);
  const { temperature } = draft;

  const timeStepper = (key: 'heatingTime' | 'blazeTime', title: string) => {
    const to = (value: number) =>
      value >= LIMITS.time.min && value <= LIMITS.time.max
        ? () => setDraft({ ...draft, [key]: value })
        : null;
    return (
      <Stepper
        label={title}
        value={`${draft[key]} s`}
        less={{ label: `Decrease ${title}`, onClick: to(draft[key] - STEP) }}
        more={{ label: `Increase ${title}`, onClick: to(draft[key] + STEP) }}
      />
    );
  };

  const cooler = () => {
    if (temperature === undefined) return null;
    const next = temperature - STEP;
    return () => setDraft({ ...draft, temperature: next < LIMITS.temperature.min ? undefined : next });
  };
  const hotter = () => {
    const next = temperature === undefined ? FIRST_TEMPERATURE : temperature + STEP;
    return next > LIMITS.temperature.max ? null : () => setDraft({ ...draft, temperature: next });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave({ ...draft, name: draft.name.trim() || 'My profile' });
      }}
    >
      <input
        aria-label="Name"
        placeholder="Name"
        maxLength={LIMITS.nameLength}
        value={draft.name}
        onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        className="mb-3 w-full rounded-2xl bg-white/6 px-4.5 py-3.5 text-lg placeholder:text-ink/45"
      />
      <div className="rows">
        <div className="form-row">Heating {timeStepper('heatingTime', 'Heating')}</div>
        <div className="form-row">Inhale {timeStepper('blazeTime', 'Inhale')}</div>
        <div className="form-row">
          Temperature
          <Stepper
            label="Temperature"
            value={temperature === undefined ? 'none' : `${temperature}°`}
            less={{ label: 'Decrease Temperature', onClick: cooler() }}
            more={{ label: 'Increase Temperature', onClick: hotter() }}
          />
        </div>
      </div>
      <div className="mt-4 mb-2 flex justify-end gap-2">
        {onDelete && (
          <button type="button" onClick={onDelete} className="quiet-button mr-auto">
            Delete
          </button>
        )}
        <button type="button" onClick={onCancel} className="quiet-button">
          Cancel
        </button>
        <button type="submit" className="solid-button">
          Save
        </button>
      </div>
    </form>
  );
}
