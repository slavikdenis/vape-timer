import { useState } from 'react';
import { version } from '../../package.json';
import { Sheet } from '../ui/Sheet.tsx';
import { GithubIcon, MinusIcon, PlusIcon } from '../ui/icons.tsx';
import { About } from './About.tsx';
import { Ambient } from './Ambient.tsx';
import { type Profile, type Prototype, BACKGROUNDS, clock } from './model.ts';

export const Ratio = ({ profile }: { profile: Profile }) => (
  <span aria-hidden className="ratio">
    <i style={{ flexGrow: profile.heat }} />
    <i style={{ flexGrow: profile.blaze }} />
  </span>
);

const Stepper = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) => (
  <div className="flex items-center justify-between py-2">
    <span>{label}</span>
    <span className="flex items-center gap-4">
      <button
        type="button"
        aria-label={`Less ${label}`}
        className="round-step"
        onClick={() => onChange(Math.max(5, value - 5))}
      >
        <MinusIcon className="size-3" />
      </button>
      <span className="w-12 text-center tabular-nums">{value} s</span>
      <button
        type="button"
        aria-label={`More ${label}`}
        className="round-step"
        onClick={() => onChange(value + 5)}
      >
        <PlusIcon className="size-3" />
      </button>
    </span>
  </div>
);

function ProfilesSheet({ app }: { app: Prototype }) {
  const [draft, setDraft] = useState<Profile | null>(null);
  const [note, setNote] = useState('');
  const custom = app.profiles.filter(({ isCustom }) => isCustom);

  const exportProfiles = async () => {
    const json = JSON.stringify({
      version: 1,
      profiles: custom.map(({ name, heat, blaze }) => ({ name, heat, blaze })),
    });
    await navigator.clipboard.writeText(json).then(
      () => setNote(`Copied ${custom.length} of your profiles as JSON`),
      () => setNote('This browser did not allow copying'),
    );
  };
  const importProfiles = async () => {
    try {
      const { profiles } = JSON.parse(await navigator.clipboard.readText()) as { profiles: Profile[] };
      app.addProfiles(profiles.map((one) => ({ ...one, id: crypto.randomUUID(), isCustom: true })));
      setNote(`Added ${profiles.length} from the clipboard`);
    } catch {
      setNote('No profiles found in the clipboard');
    }
  };

  return (
    <Sheet
      title={draft ? 'New profile' : 'Profiles'}
      isOpen={app.sheet === 'profiles'}
      onClose={() => {
        app.setSheet(null);
        setDraft(null);
        setNote('');
      }}
      footer={
        draft ? undefined : (
          <>
            <span role="status" className="text-sm text-ink/60">
              {note}
            </span>
            <span className="flex gap-2">
              <button type="button" className="quiet" onClick={() => void importProfiles()}>
                Import
              </button>
              <button
                type="button"
                className="quiet"
                disabled={!custom.length}
                onClick={() => void exportProfiles()}
              >
                Export
              </button>
            </span>
          </>
        )
      }
    >
      <SheetGlow app={app} />
      {draft ? (
        <form
          className="py-2"
          onSubmit={(event) => {
            event.preventDefault();
            const saved = { ...draft, name: draft.name.trim() || 'My profile' };
            app.saveProfile(saved);
            app.selectProfile(saved.id);
            setDraft(null);
          }}
        >
          <input
            aria-label="Name"
            placeholder="Name"
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            className="mb-2 w-full border-b border-line bg-transparent py-2 text-xl outline-none focus:border-ink"
          />
          <Stepper label="Heating" value={draft.heat} onChange={(heat) => setDraft({ ...draft, heat })} />
          <Stepper label="Inhale" value={draft.blaze} onChange={(blaze) => setDraft({ ...draft, blaze })} />
          <div className="mt-4 mb-2 flex justify-end gap-2">
            <button type="button" className="quiet" onClick={() => setDraft(null)}>
              Cancel
            </button>
            <button type="submit" className="solid">
              Save
            </button>
          </div>
        </form>
      ) : (
        <ul className="sheet-group">
          {app.profiles.map((profile) => (
            <li key={profile.id} className="flex items-center">
              <button
                type="button"
                aria-pressed={profile.id === app.profile.id}
                onClick={() => {
                  app.selectProfile(profile.id);
                  app.setSheet(null);
                }}
                className="profile-row"
              >
                <span>{profile.name}</span>
                <span className="text-sm text-ink/60 tabular-nums">
                  {profile.heat} / {profile.blaze} s
                </span>
                <Ratio profile={profile} />
              </button>
              {profile.isCustom && (
                <button
                  type="button"
                  aria-label={`Delete ${profile.name}`}
                  className="quiet"
                  onClick={() => app.removeProfile(profile.id)}
                >
                  Delete
                </button>
              )}
            </li>
          ))}
          <li>
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-3 py-3.5 text-ink/70 hover:text-ink"
              onClick={() =>
                setDraft({ id: crypto.randomUUID(), name: '', heat: 30, blaze: 15, isCustom: true })
              }
            >
              <PlusIcon className="size-3.5" /> New profile
            </button>
          </li>
        </ul>
      )}
    </Sheet>
  );
}

const AUTO_STOP_STEP = 30;
const AUTO_STOP_MAX = 3600;

/** Off keeps the time visible but still, so nothing jumps when it is switched on. */
function AutoStop({ app }: { app: Prototype }) {
  const { stopAfter, shortestStop, setAutoStopTime, toggles } = app;
  const isOn = toggles.autoStop;
  const shorter = Math.max(shortestStop, (Math.ceil(stopAfter / AUTO_STOP_STEP) - 1) * AUTO_STOP_STEP);
  const longer = Math.min(AUTO_STOP_MAX, (Math.floor(stopAfter / AUTO_STOP_STEP) + 1) * AUTO_STOP_STEP);

  return (
    <div className="flex items-center border-t border-line py-2.5">
      <label htmlFor="auto-stop" className="mr-auto cursor-pointer">
        Auto Stop
      </label>
      <span
        className="stepper mr-3 flex items-center gap-1 transition-opacity"
        style={{ opacity: isOn ? 1 : 0.35 }}
      >
        <button
          type="button"
          aria-label="Stop sooner"
          className="round-step"
          disabled={!isOn || stopAfter <= shortestStop}
          onClick={() => setAutoStopTime(shorter)}
        >
          <MinusIcon className="size-3" />
        </button>
        <output className="w-14 text-center tabular-nums">{clock(stopAfter)}</output>
        <button
          type="button"
          aria-label="Stop later"
          className="round-step"
          disabled={!isOn || stopAfter >= AUTO_STOP_MAX}
          onClick={() => setAutoStopTime(longer)}
        >
          <PlusIcon className="size-3" />
        </button>
      </span>
      <input
        id="auto-stop"
        type="checkbox"
        role="switch"
        className="switch"
        checked={isOn}
        onChange={() => app.toggle('autoStop')}
      />
    </div>
  );
}

const TOGGLES = [
  ['wakeLock', 'Keep the screen on'],
  ['vibrations', 'Vibrate when it is time to inhale'],
] as const;

/** The aurora continues inside the sheets; the livelier backgrounds would get in the way of reading. */
const SheetGlow = ({ app }: { app: Prototype }) =>
  app.background === 'Aurora' ? <Ambient kind="Aurora" /> : null;

export const Sheets = ({ app }: { app: Prototype }) => (
  <>
    <ProfilesSheet app={app} />
    <Sheet
      title="Settings"
      isOpen={app.sheet === 'settings'}
      onClose={() => app.setSheet(null)}
      footer={
        <>
          <span className="text-xs">Version: {version}</span>
          <a href="https://github.com/slavikdenis/vape-timer" target="_blank" aria-label="Source on GitHub">
            <GithubIcon className="size-7.5 fill-white" />
          </a>
        </>
      }
    >
      <SheetGlow app={app} />
      <h3 className="mt-3 mb-3 text-sm text-ink/60">Background</h3>
      <div className="mb-5 grid grid-cols-4 gap-2">
        {BACKGROUNDS.map((kind) => (
          <button
            key={kind}
            type="button"
            aria-pressed={kind === app.background}
            onClick={() => app.setBackground(kind)}
            className="swatch"
          >
            <span className="swatch-view">{app.sheet === 'settings' && <Ambient kind={kind} />}</span>
            {kind}
          </button>
        ))}
      </div>
      <div className="sheet-group">
        <AutoStop app={app} />
        {TOGGLES.map(([key, label]) => (
          <label
            key={key}
            className="flex cursor-pointer items-center justify-between border-t border-line py-3.5"
          >
            {label}
            <input
              type="checkbox"
              role="switch"
              className="switch"
              checked={app.toggles[key]}
              onChange={() => app.toggle(key)}
            />
          </label>
        ))}
      </div>
    </Sheet>
    <Sheet title="About" isOpen={app.sheet === 'about'} onClose={() => app.setSheet(null)}>
      <SheetGlow app={app} />
      <About profile={app.profile} />
    </Sheet>
  </>
);
