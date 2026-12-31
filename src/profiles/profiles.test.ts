import { beforeEach, describe, expect, it } from 'vitest';
import {
  type Profile,
  PRESETS,
  exportProfiles,
  loadProfiles,
  mergeProfiles,
  parseProfiles,
  saveProfiles,
} from './profiles.ts';

const evening: Profile = { id: 'a', name: 'Evening', heatingTime: 45, blazeTime: 10, temperature: 185 };

describe('stored profiles', () => {
  beforeEach(() => localStorage.clear());

  it('starts with the first preset and nothing of your own', () => {
    expect(loadProfiles()).toEqual({ own: [], selectedId: PRESETS[0].id });
  });

  it('starts with the times of version 1, so nobody loses the timer they are used to', () => {
    expect(PRESETS[0]).toMatchObject({ heatingTime: 30, blazeTime: 15 });
  });

  it('turns times changed in version 1 into a profile and selects it', () => {
    localStorage.setItem('heatingTime', '40');
    localStorage.setItem('blazeTime', '15');
    const { own, selectedId } = loadProfiles();
    expect(own).toEqual([{ id: selectedId, name: 'My timer', heatingTime: 40, blazeTime: 15 }]);
  });

  it('does not bring the version 1 times back once profiles were saved', () => {
    localStorage.setItem('heatingTime', '40');
    saveProfiles({ own: [], selectedId: PRESETS[1].id });
    expect(loadProfiles()).toEqual({ own: [], selectedId: PRESETS[1].id });
  });

  it('round-trips through storage', () => {
    saveProfiles({ own: [evening], selectedId: 'a' });
    expect(loadProfiles()).toEqual({ own: [evening], selectedId: 'a' });
  });

  it('falls back to the first preset when the selected profile is gone', () => {
    saveProfiles({ own: [], selectedId: 'a' });
    expect(loadProfiles().selectedId).toBe(PRESETS[0].id);
  });

  it.each(['not json', '{}', '[{"name":"x"}]', '[null]'])('ignores damaged storage: %s', (stored) => {
    localStorage.setItem('profiles', stored);
    expect(loadProfiles().own).toEqual([]);
  });
});

describe('sharing profiles', () => {
  it('imports what it exported, under new ids', () => {
    const [imported] = parseProfiles(exportProfiles([evening]));
    expect(imported).toEqual({ ...evening, id: imported.id });
    expect(imported.id).not.toBe(evening.id);
  });

  it('exports readable JSON without internal ids', () => {
    expect(JSON.parse(exportProfiles([evening]))).toEqual({
      app: 'vape-timer',
      version: 1,
      profiles: [{ name: 'Evening', heatingTime: 45, blazeTime: 10, temperature: 185 }],
    });
  });

  it.each([
    'hello',
    '',
    '[]',
    '{"profiles":[]}',
    '{"profiles":[{"name":"","heatingTime":30,"blazeTime":15}]}',
    '{"profiles":[{"name":"x","heatingTime":0,"blazeTime":15}]}',
    '{"profiles":[{"name":"x","heatingTime":30,"blazeTime":99999}]}',
    '{"profiles":[{"name":"x","heatingTime":"30","blazeTime":15}]}',
    '{"profiles":[{"name":"x","heatingTime":30,"blazeTime":15,"temperature":900}]}',
  ])('finds no profiles in %s', (text) => {
    expect(parseProfiles(text)).toEqual([]);
  });

  it('adds only profiles that are not there yet', () => {
    const copy = { ...evening, id: 'b' };
    const other = { ...evening, id: 'c', name: 'Morning' };
    expect(mergeProfiles([evening], [copy, other])).toEqual([evening, other]);
  });
});
