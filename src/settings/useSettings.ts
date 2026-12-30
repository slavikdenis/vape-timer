import { useState } from 'react';
import { type Settings, changeSettings, loadSettings, saveSettings } from './settings.ts';

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);

  const change = (update: Partial<Settings>) => {
    const next = changeSettings(settings, update);
    saveSettings(next);
    setSettings(next);
  };

  return [settings, change] as const;
}
