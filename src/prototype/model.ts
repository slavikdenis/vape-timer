import { useEffect, useEffectEvent, useRef, useState } from 'react';

export type Profile = { id: string; name: string; heat: number; blaze: number; isCustom?: boolean };

/** Placeholder presets; only the first is what the app uses today. */
const PRESETS: Profile[] = [
  { id: 'classic', name: 'Classic', heat: 30, blaze: 15 },
  { id: 'quick', name: 'Quick', heat: 20, blaze: 10 },
  { id: 'slow', name: 'Slow', heat: 45, blaze: 20 },
  { id: 'deep', name: 'Deep', heat: 60, blaze: 25 },
];

export const BACKGROUNDS = ['Off', 'Aurora', 'Embers', 'Waves'] as const;
export type Background = (typeof BACKGROUNDS)[number];

export function usePrototype(speed: number, defaultBackground: Background) {
  const [profiles, setProfiles] = useState(PRESETS);
  const [profileId, setProfileId] = useState('classic');
  const [chosenBackground, setBackground] = useState<Background | null>(null);
  const [toggles, setToggles] = useState({ autoStop: false, wakeLock: true, vibrations: true });
  const [sheet, setSheet] = useState<'profiles' | 'settings' | 'about' | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);
  const [autoStopTime, setAutoStopTime] = useState(300);

  const profile = profiles.find(({ id }) => id === profileId) ?? PRESETS[0];
  const roundLength = profile.heat + profile.blaze;
  /** Never shorter than one full round, as in the app today. */
  const stopAfter = Math.max(autoStopTime, roundLength);

  const reset = () => {
    setIsRunning(false);
    elapsedRef.current = 0;
    setElapsed(0);
  };

  const advance = useEffectEvent((passed: number) => {
    elapsedRef.current += passed;
    if (toggles.autoStop && elapsedRef.current > stopAfter) reset();
    else setElapsed(elapsedRef.current);
  });

  useEffect(() => {
    if (!isRunning) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const passed = ((now - last) / 1000) * speed;
      last = now;
      advance(Math.max(0, passed));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [isRunning, speed]);

  const intoRound = elapsed % roundLength;
  const isHeating = intoRound < profile.heat;
  const length = isHeating ? profile.heat : profile.blaze;
  const into = isHeating ? intoRound : intoRound - profile.heat;

  return {
    profiles,
    profile,
    selectProfile: (id: string) => {
      reset();
      setProfileId(id);
    },
    saveProfile: (saved: Profile) => {
      setProfiles((all) =>
        all.some(({ id }) => id === saved.id)
          ? all.map((one) => (one.id === saved.id ? saved : one))
          : [...all, saved],
      );
    },
    addProfiles: (added: Profile[]) => setProfiles((all) => [...all, ...added]),
    removeProfile: (id: string) => {
      setProfiles((all) => all.filter((one) => one.id !== id));
      if (id === profileId) setProfileId('classic');
    },
    background: chosenBackground ?? defaultBackground,
    setBackground,
    stopAfter,
    shortestStop: roundLength,
    setAutoStopTime,
    toggles,
    toggle: (key: keyof typeof toggles) => setToggles((all) => ({ ...all, [key]: !all[key] })),
    sheet,
    setSheet,
    timer: {
      status: isRunning ? ('running' as const) : elapsed > 0 ? ('paused' as const) : ('idle' as const),
      phase: isHeating ? ('heat' as const) : ('blaze' as const),
      /** Whole seconds left; reaches 0 together with the ring, as in the app today. */
      left: Math.floor(length - into),
      /** What is left of the phase, 1 to 0: every phase has the full circle to itself. */
      share: 1 - into / length,
      /** 0 to 1 through the current phase. */
      progress: into / length,
      /** 0 to 1 through the current round. */
      roundProgress: intoRound / roundLength,
      round: Math.floor(elapsed / roundLength),
      total: elapsed,
      toggle: () => setIsRunning((value) => !value),
      reset,
    },
  };
}

export type Prototype = ReturnType<typeof usePrototype>;
export type VariantProps = { app: Prototype };

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, '0')}`;

const ease = (share: number) => (1 - Math.cos(share * Math.PI)) / 2;

/** 0 when empty, 1 when full: swells while heating, empties during the inhale. */
export const fullness = ({ status, phase, progress }: Prototype['timer']) =>
  status === 'idle' ? 0.35 : phase === 'heat' ? ease(progress) : 1 - ease(progress);

export const wordFor = ({ status, phase }: Prototype['timer']) =>
  status === 'paused' ? 'Paused' : phase === 'heat' ? 'Heating' : 'Inhale';
