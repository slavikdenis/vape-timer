import { useRegisterSW } from 'virtual:pwa-register/react';
import { Toast } from '../ui/Toast.tsx';

/** Updating reloads the page, so the offer waits until no session is in progress. */
export function UpdatePrompt({ isTimerIdle }: { isTimerIdle: boolean }) {
  const {
    needRefresh: [isUpdateReady, setIsUpdateReady],
    updateServiceWorker,
  } = useRegisterSW();

  if (!isUpdateReady || !isTimerIdle) return null;

  return (
    <Toast
      title="New version available"
      onClose={() => setIsUpdateReady(false)}
      action={
        <button type="button" onClick={() => void updateServiceWorker()} className="solid-button mt-3">
          Reload
        </button>
      }
    >
      Reload to update. Your profiles and settings stay.
    </Toast>
  );
}
