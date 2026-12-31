import { useState } from 'react';
import {
  type Profile,
  type StoredProfiles,
  PRESETS,
  loadProfiles,
  mergeProfiles,
  saveProfiles,
} from './profiles.ts';

export function useProfiles() {
  const [stored, setStored] = useState(loadProfiles);
  const { own, selectedId } = stored;
  const all = [...PRESETS, ...own];

  const update = (change: Partial<StoredProfiles>) => {
    const next = { ...stored, ...change };
    saveProfiles(next);
    setStored(next);
  };

  return {
    own,
    all,
    selected: all.find(({ id }) => id === selectedId) ?? PRESETS[0],
    select: (id: string) => update({ selectedId: id }),
    /** Adds the profile or replaces the one with its id, and selects it. */
    save: (profile: Profile) => {
      const isKnown = own.some(({ id }) => id === profile.id);
      update({
        own: isKnown ? own.map((one) => (one.id === profile.id ? profile : one)) : [...own, profile],
        selectedId: profile.id,
      });
    },
    remove: (id: string) =>
      update({
        own: own.filter((one) => one.id !== id),
        selectedId: id === selectedId ? PRESETS[0].id : selectedId,
      }),
    /** Returns how many were new. */
    add: (profiles: Profile[]) => {
      const merged = mergeProfiles(own, profiles);
      update({ own: merged });
      return merged.length - own.length;
    },
  };
}

export type Profiles = ReturnType<typeof useProfiles>;
