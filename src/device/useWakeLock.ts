import { useEffect } from 'react';

export const isWakeLockSupported = () => 'wakeLock' in navigator;

/** Keeps the screen on while `active`. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !isWakeLockSupported()) return;

    let isWanted = true;
    let lock: WakeLockSentinel | undefined;

    const acquire = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const granted = await navigator.wakeLock.request('screen');
        if (isWanted) lock = granted;
        else await granted.release();
      } catch (error) {
        // the system may refuse, for example on low battery; the timer works without it
        console.warn('Screen wake lock was refused', error);
      }
    };
    const handleVisibilityChange = () => void acquire();

    void acquire();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isWanted = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void lock?.release();
    };
  }, [active]);
}
