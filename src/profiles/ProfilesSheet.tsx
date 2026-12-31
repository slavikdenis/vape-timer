import { useState } from 'react';
import { Sheet } from '../ui/Sheet.tsx';
import { PlusIcon } from '../ui/icons.tsx';
import { ProfileForm } from './ProfileForm.tsx';
import { type Profile, PRESETS, exportProfiles, parseProfiles } from './profiles.ts';
import type { Profiles } from './useProfiles.ts';

type View = { name: 'list' } | { name: 'form'; profile: Profile } | { name: 'paste'; text: string };

const LIST: View = { name: 'list' };
const counted = (count: number) => `${count} ${count === 1 ? 'profile' : 'profiles'}`;

type ProfilesSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  hasAurora: boolean;
  profiles: Profiles;
  /** Runs a change that alters the running times, after asking if a session is in progress. */
  onTimesChange: (change: () => void) => void;
};

export function ProfilesSheet({ isOpen, onClose, hasAurora, profiles, onTimesChange }: ProfilesSheetProps) {
  const { own, all, selected } = profiles;
  const [view, setView] = useState(LIST);
  const [message, setMessage] = useState('');

  const show = (next: View, text = '') => {
    setView(next);
    setMessage(text);
  };

  const importText = (text: string) => {
    const found = parseProfiles(text);
    if (found.length === 0) return false;
    const added = profiles.add(found);
    show(LIST, added > 0 ? `Added ${counted(added)}` : 'You have these already');
    return true;
  };

  const importFromClipboard = async () => {
    // Without clipboard access, or with something else in it, there is a field to paste into.
    const text = await navigator.clipboard.readText().catch(() => '');
    if (!importText(text)) show({ name: 'paste', text: '' });
  };

  const exportToClipboard = async () => {
    const text = exportProfiles(own);
    await navigator.clipboard.writeText(text).then(
      () => setMessage(`Copied ${counted(own.length)}`),
      () => show({ name: 'paste', text }, 'Copy this text'),
    );
  };

  const title = { list: 'Profiles', form: 'Profile', paste: 'Import' }[view.name];

  return (
    <Sheet
      title={title}
      isOpen={isOpen}
      onClose={onClose}
      hasAurora={hasAurora}
      footer={
        view.name === 'list' && (
          <>
            <span role="status" className="text-sm">
              {message}
            </span>
            <span className="flex gap-2 text-ink">
              <button type="button" onClick={() => void importFromClipboard()} className="quiet-button">
                Import
              </button>
              <button
                type="button"
                disabled={own.length === 0}
                onClick={() => void exportToClipboard()}
                className="quiet-button"
              >
                Export
              </button>
            </span>
          </>
        )
      }
    >
      {view.name === 'list' && (
        <>
          <ul className="rows mt-1">
            {all.map((profile) => {
              const { id, name, heatingTime, blazeTime, temperature } = profile;
              const isSelected = id === selected.id;
              return (
                <li key={id} className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (isSelected) return onClose();
                      onTimesChange(() => {
                        profiles.select(id);
                        onClose();
                      });
                    }}
                    className="flex min-h-14.5 min-w-0 grow cursor-pointer items-center gap-3 text-left"
                  >
                    <span className={`mr-auto truncate text-[17px] ${isSelected ? 'font-semibold' : ''}`}>
                      {name}
                      {isSelected && ' ✓'}
                    </span>
                    {temperature !== undefined && <span className="text-sm">{temperature}°</span>}
                    <span className="text-sm text-ink/60 tabular-nums">
                      {heatingTime} / {blazeTime} s
                    </span>
                    <span aria-hidden className="ratio">
                      <i style={{ flexGrow: heatingTime }} />
                      <i style={{ flexGrow: blazeTime }} />
                    </span>
                  </button>
                  {!PRESETS.includes(profile) && (
                    <button
                      type="button"
                      aria-label={`Edit ${name}`}
                      onClick={() => show({ name: 'form', profile })}
                      className="quiet-button -mr-1.5 h-8.5 px-3 text-sm"
                    >
                      Edit
                    </button>
                  )}
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={() =>
                  show({ name: 'form', profile: { ...selected, id: crypto.randomUUID(), name: '' } })
                }
                className="flex min-h-14.5 w-full cursor-pointer items-center gap-3 text-ink/70 hover:text-ink"
              >
                <PlusIcon className="size-3.5" /> New profile
              </button>
            </li>
          </ul>
          <p className="px-1 pt-3 text-sm text-ink/60">
            Set the temperature on your vaporizer; the app only reminds you. The times are a starting point.
          </p>
        </>
      )}

      {view.name === 'form' && (
        <ProfileForm
          profile={view.profile}
          onCancel={() => show(LIST)}
          onSave={(profile) =>
            onTimesChange(() => {
              profiles.save(profile);
              show(LIST);
            })
          }
          onDelete={
            own.some(({ id }) => id === view.profile.id)
              ? () => {
                  const remove = () => {
                    profiles.remove(view.profile.id);
                    show(LIST, `Deleted ${view.profile.name}`);
                  };
                  if (view.profile.id === selected.id) onTimesChange(remove);
                  else remove();
                }
              : undefined
          }
        />
      )}

      {view.name === 'paste' && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!importText(view.text)) setMessage('There are no profiles in this text');
          }}
        >
          <label htmlFor="profiles-text" className="block py-2 text-ink/75">
            {message || 'Paste the text you exported'}
          </label>
          <textarea
            id="profiles-text"
            rows={7}
            value={view.text}
            onChange={(event) => setView({ name: 'paste', text: event.target.value })}
            className="w-full resize-none rounded-2xl bg-white/6 p-4 font-mono text-sm"
          />
          <div className="mt-3 mb-2 flex justify-end gap-2">
            <button type="button" onClick={() => show(LIST)} className="quiet-button">
              Cancel
            </button>
            <button type="submit" className="solid-button">
              Import
            </button>
          </div>
        </form>
      )}
    </Sheet>
  );
}
