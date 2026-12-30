import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  changeSettings,
  hasDefaultTimers,
  loadSettings,
  saveSettings,
} from './settings.ts';

describe('settings', () => {
  beforeEach(() => localStorage.clear());

  it('starts with the defaults', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('reads what version 1 of the app stored', () => {
    localStorage.setItem('heatingTime', '35');
    localStorage.setItem('blazeTime', '10');
    localStorage.setItem('autoStopTimer', 'true');
    localStorage.setItem('vibrations', 'false');
    expect(loadSettings()).toEqual({
      ...DEFAULT_SETTINGS,
      heatingTime: 35,
      blazeTime: 10,
      autoStopTimer: true,
      vibrations: false,
    });
  });

  it('round-trips through storage', () => {
    const settings = { ...DEFAULT_SETTINGS, heatingTime: 45, screenWakeLock: false };
    saveSettings(settings);
    expect(loadSettings()).toEqual(settings);
  });

  it.each(['not json', 'null', '"30"', '{}'])('falls back to the default when storage holds %s', (stored) => {
    localStorage.setItem('heatingTime', stored);
    expect(loadSettings().heatingTime).toBe(DEFAULT_SETTINGS.heatingTime);
  });

  it('raises auto stop so it is never shorter than one full round', () => {
    const settings = { ...DEFAULT_SETTINGS, heatingTime: 30, blazeTime: 15, autoStopTime: 45 };
    expect(changeSettings(settings, { blazeTime: 20 }).autoStopTime).toBe(50);
    expect(changeSettings(settings, { blazeTime: 10 }).autoStopTime).toBe(45);
  });

  it('knows whether the timers are at their defaults', () => {
    expect(hasDefaultTimers({ ...DEFAULT_SETTINGS, vibrations: false })).toBe(true);
    expect(hasDefaultTimers({ ...DEFAULT_SETTINGS, blazeTime: 20 })).toBe(false);
  });
});
