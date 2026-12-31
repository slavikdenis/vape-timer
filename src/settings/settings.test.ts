import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, autoStopSteps, loadSettings, saveSettings } from './settings.ts';

describe('settings', () => {
  beforeEach(() => localStorage.clear());

  it('starts with the defaults', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('reads what version 1 of the app stored', () => {
    localStorage.setItem('autoStopTime', '120');
    localStorage.setItem('autoStopTimer', 'true');
    localStorage.setItem('vibrations', 'false');
    expect(loadSettings()).toEqual({
      ...DEFAULT_SETTINGS,
      autoStopTime: 120,
      autoStopTimer: true,
      vibrations: false,
    });
  });

  it('round-trips through storage', () => {
    const settings = { ...DEFAULT_SETTINGS, background: 'waves', screenWakeLock: false } as const;
    saveSettings(settings);
    expect(loadSettings()).toEqual(settings);
  });

  it.each(['not json', 'null', '"30"', '{}'])('falls back to the default when storage holds %s', (stored) => {
    localStorage.setItem('autoStopTime', stored);
    expect(loadSettings().autoStopTime).toBe(DEFAULT_SETTINGS.autoStopTime);
  });

  it('falls back to the default for an unknown background', () => {
    localStorage.setItem('background', '"disco"');
    expect(loadSettings().background).toBe(DEFAULT_SETTINGS.background);
  });
});

describe('autoStopSteps', () => {
  it.each([
    { time: 300, round: 45, current: 300, sooner: 270, later: 330 },
    { time: 305, round: 45, current: 305, sooner: 300, later: 330 },
    { time: 60, round: 45, current: 60, sooner: 45, later: 90 },
    { time: 45, round: 45, current: 45, sooner: null, later: 60 },
    { time: 30, round: 45, current: 45, sooner: null, later: 60 },
    { time: 3600, round: 45, current: 3600, sooner: 3570, later: null },
  ])('from $time s with rounds of $round s', ({ time, round, current, sooner, later }) => {
    expect(autoStopSteps(time, round)).toEqual({ current, sooner, later });
  });
});
