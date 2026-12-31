import { readStored, writeStored } from '../storage.ts';

export const BACKGROUNDS = ['off', 'aurora', 'embers', 'waves'] as const;
export type Background = (typeof BACKGROUNDS)[number];

export type Settings = {
  autoStopTime: number;
  autoStopTimer: boolean;
  screenWakeLock: boolean;
  vibrations: boolean;
  background: Background;
};

export const DEFAULT_SETTINGS: Settings = {
  autoStopTime: 300,
  autoStopTimer: false,
  screenWakeLock: true,
  vibrations: true,
  background: 'aurora',
};

const isBackground = (value: unknown): value is Background => BACKGROUNDS.includes(value as Background);

function read<T extends number | boolean>(key: keyof Settings, fallback: T): T {
  const stored = readStored(key);
  return typeof stored === typeof fallback ? (stored as T) : fallback;
}

/** One storage key per setting, in the format version 1 used, so existing users keep theirs. */
export function loadSettings(): Settings {
  const background = readStored('background');
  return {
    autoStopTime: read('autoStopTime', DEFAULT_SETTINGS.autoStopTime),
    autoStopTimer: read('autoStopTimer', DEFAULT_SETTINGS.autoStopTimer),
    screenWakeLock: read('screenWakeLock', DEFAULT_SETTINGS.screenWakeLock),
    vibrations: read('vibrations', DEFAULT_SETTINGS.vibrations),
    background: isBackground(background) ? background : DEFAULT_SETTINGS.background,
  };
}

export function saveSettings(settings: Settings) {
  for (const [key, value] of Object.entries(settings)) writeStored(key, value);
}

const AUTO_STOP_STEP = 30;
const AUTO_STOP_MAX = 3600;

/** Auto Stop is never shorter than one full round, whatever is stored. */
export const autoStopSeconds = (time: number, round: number) => Math.max(time, round);

/** The time in use and the next ones in both directions; `null` where the limit is reached. */
export function autoStopSteps(time: number, round: number) {
  const current = autoStopSeconds(time, round);
  const sooner = (Math.ceil(current / AUTO_STOP_STEP) - 1) * AUTO_STOP_STEP;
  const later = (Math.floor(current / AUTO_STOP_STEP) + 1) * AUTO_STOP_STEP;
  return {
    current,
    sooner: current > round ? Math.max(sooner, round) : null,
    later: later <= AUTO_STOP_MAX ? later : null,
  };
}
