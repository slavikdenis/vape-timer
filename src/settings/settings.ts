export type Settings = {
  heatingTime: number;
  blazeTime: number;
  autoStopTime: number;
  autoStopTimer: boolean;
  screenWakeLock: boolean;
  vibrations: boolean;
};

export const DEFAULT_TIMERS = { heatingTime: 30, blazeTime: 15, autoStopTime: 300 };

export const DEFAULT_SETTINGS: Settings = {
  ...DEFAULT_TIMERS,
  autoStopTimer: false,
  screenWakeLock: true,
  vibrations: true,
};

function readStored<T extends number | boolean>(key: keyof Settings, fallback: T): T {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    return typeof stored === typeof fallback ? (stored as T) : fallback;
  } catch {
    return fallback;
  }
}

/** One storage key per setting, in the format version 1 used, so existing users keep theirs. */
export const loadSettings = (): Settings => ({
  heatingTime: readStored('heatingTime', DEFAULT_SETTINGS.heatingTime),
  blazeTime: readStored('blazeTime', DEFAULT_SETTINGS.blazeTime),
  autoStopTime: readStored('autoStopTime', DEFAULT_SETTINGS.autoStopTime),
  autoStopTimer: readStored('autoStopTimer', DEFAULT_SETTINGS.autoStopTimer),
  screenWakeLock: readStored('screenWakeLock', DEFAULT_SETTINGS.screenWakeLock),
  vibrations: readStored('vibrations', DEFAULT_SETTINGS.vibrations),
});

export function saveSettings(settings: Settings) {
  for (const [key, value] of Object.entries(settings)) {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

export function changeSettings(settings: Settings, change: Partial<Settings>): Settings {
  const next = { ...settings, ...change };
  return { ...next, autoStopTime: Math.max(next.autoStopTime, next.heatingTime + next.blazeTime) };
}

export const hasDefaultTimers = ({ heatingTime, blazeTime, autoStopTime }: Settings) =>
  heatingTime === DEFAULT_TIMERS.heatingTime &&
  blazeTime === DEFAULT_TIMERS.blazeTime &&
  autoStopTime === DEFAULT_TIMERS.autoStopTime;
