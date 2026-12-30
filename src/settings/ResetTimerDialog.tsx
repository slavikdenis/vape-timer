import type { ClockStatus } from '../timer/clock.ts';
import { Modal } from '../ui/Modal.tsx';

type ResetTimerDialogProps = {
  isOpen: boolean;
  status: ClockStatus;
  onCancel: () => void;
  onConfirm: () => void;
};

export const ResetTimerDialog = ({ isOpen, status, onCancel, onConfirm }: ResetTimerDialogProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onCancel}
    role="alertdialog"
    aria-labelledby="reset-timer-title"
    aria-describedby="reset-timer-text"
    className="alert"
  >
    <div className="px-6 py-4">
      <h2 id="reset-timer-title" className="text-lg font-bold">
        Changing timers
      </h2>
      <p id="reset-timer-text" className="mt-4">
        You have to reset the current timer before changing settings. The timer is currently{' '}
        {status === 'PAUSED' ? 'paused' : 'running'}.
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="button bg-white/8 hover:bg-white/16">
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="button bg-danger-soft text-page hover:bg-danger-soft/85"
        >
          Reset the timer
        </button>
      </div>
    </div>
  </Modal>
);
