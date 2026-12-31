import { readStored, writeStored } from '../storage.ts';

export type Profile = {
  id: string;
  name: string;
  /** Seconds. */
  heatingTime: number;
  /** Seconds. */
  blazeTime: number;
  /** °C, to set on the vaporizer. The app only shows it. */
  temperature?: number;
};

export type StoredProfiles = { own: Profile[]; selectedId: string };

/**
 * The first one is what version 1 used. The runs follow what vaporizer guides agree on: start around
 * 180 °C, continue around 190 °C, finish between 200 and 210 °C, with slow draws of 5 to 15 seconds.
 * The times are starting points; how fast material heats up depends on the device.
 */
export const PRESETS: Profile[] = [
  { id: 'classic', name: 'Classic', heatingTime: 30, blazeTime: 15 },
  { id: 'first-run', name: 'First run', heatingTime: 30, blazeTime: 15, temperature: 180 },
  { id: 'second-run', name: 'Second run', heatingTime: 30, blazeTime: 10, temperature: 190 },
  { id: 'final-run', name: 'Final run', heatingTime: 40, blazeTime: 10, temperature: 205 },
];

export const LIMITS = {
  time: { min: 5, max: 1800 },
  temperature: { min: 100, max: 230 },
  nameLength: 30,
};

export const roundSeconds = ({ heatingTime, blazeTime }: Profile) => heatingTime + blazeTime;

const isWithin = (value: unknown, { min, max }: { min: number; max: number }): value is number =>
  typeof value === 'number' && value >= min && value <= max;

function isProfile(value: unknown): value is Omit<Profile, 'id'> {
  if (typeof value !== 'object' || value === null) return false;
  const { name, heatingTime, blazeTime, temperature } = value as Partial<Record<keyof Profile, unknown>>;
  return (
    typeof name === 'string' &&
    name.trim().length > 0 &&
    isWithin(heatingTime, LIMITS.time) &&
    isWithin(blazeTime, LIMITS.time) &&
    (temperature === undefined || isWithin(temperature, LIMITS.temperature))
  );
}

const content = ({ name, heatingTime, blazeTime, temperature }: Omit<Profile, 'id'>) => ({
  name: name.trim().slice(0, LIMITS.nameLength),
  heatingTime,
  blazeTime,
  ...(temperature === undefined ? {} : { temperature }),
});

/** Version 1 had one pair of times in the settings. Times somebody changed live on as a profile. */
function fromVersion1(): Profile[] {
  const [{ heatingTime, blazeTime }] = PRESETS;
  const old = {
    name: 'My timer',
    heatingTime: readStored('heatingTime') ?? heatingTime,
    blazeTime: readStored('blazeTime') ?? blazeTime,
  };
  const isChanged = old.heatingTime !== heatingTime || old.blazeTime !== blazeTime;
  return isChanged && isProfile(old) ? [{ id: 'version-1', ...content(old) }] : [];
}

export function loadProfiles(): StoredProfiles {
  const stored = readStored('profiles');
  if (stored === undefined) {
    const own = fromVersion1();
    return { own, selectedId: (own[0] ?? PRESETS[0]).id };
  }
  const own = (Array.isArray(stored) ? stored : []).filter(
    (one): one is Profile => isProfile(one) && typeof (one as Partial<Profile>).id === 'string',
  );
  const selectedId = readStored('profileId');
  const selected = [...PRESETS, ...own].find(({ id }) => id === selectedId) ?? PRESETS[0];
  return { own, selectedId: selected.id };
}

export function saveProfiles({ own, selectedId }: StoredProfiles) {
  writeStored('profiles', own);
  writeStored('profileId', selectedId);
}

export const exportProfiles = (profiles: Profile[]) =>
  JSON.stringify({ app: 'vape-timer', version: 1, profiles: profiles.map(content) }, null, 2);

/** The profiles in a text made by `exportProfiles`; empty when there are none or any is damaged. */
export function parseProfiles(text: string): Profile[] {
  try {
    const { profiles } = JSON.parse(text) as { profiles?: unknown };
    if (!Array.isArray(profiles) || !profiles.every(isProfile)) return [];
    return profiles.map((profile) => ({ id: crypto.randomUUID(), ...content(profile) }));
  } catch {
    return [];
  }
}

const isSame = (one: Profile, other: Profile) =>
  JSON.stringify(content(one)) === JSON.stringify(content(other));

export const mergeProfiles = (own: Profile[], added: Profile[]) =>
  added.reduce((all, one) => (all.some((other) => isSame(one, other)) ? all : [...all, one]), own);
