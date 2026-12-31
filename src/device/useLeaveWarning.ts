import { useEffect } from 'react';

/** Makes the browser ask before the page is closed or reloaded while `active`. */
export function useLeaveWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;

    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);
}
