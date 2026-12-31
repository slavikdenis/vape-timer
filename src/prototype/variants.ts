// PROTOTYPE, never merge: which look should the aurora have? ?variant=1..5, 0 is the one in PR #115.
import { useSyncExternalStore } from 'react';

export const VARIANTS = ['Now', 'Lava lamp', 'Droplets', 'Ribbons', 'Ink', 'Giants'];

const listeners = new Set<() => void>();

const read = () => {
  const value = Number(new URLSearchParams(location.search).get('variant') ?? 1);
  return VARIANTS[value] ? value : 1;
};

export const show = (variant: number) => {
  const url = new URL(location.href);
  url.searchParams.set('variant', String((variant + VARIANTS.length) % VARIANTS.length));
  history.replaceState(null, '', url);
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useVariant = () => useSyncExternalStore(subscribe, read);
