import { useState } from 'react';
import { version } from '../../package.json';
import { isWakeLockSupported } from '../device/useWakeLock.ts';
import { isVibrationSupported } from '../device/vibration.ts';
import type { ClockStatus } from '../timer/clock.ts';
import { Modal } from '../ui/Modal.tsx';
import { SheetHandle } from '../ui/SheetHandle.tsx';
import { CloseIcon, GithubIcon } from '../ui/icons.tsx';
import { DurationField } from './DurationField.tsx';
import { Highlight } from './InfoPopover.tsx';
import { ResetTimerDialog } from './ResetTimerDialog.tsx';
import { SwitchField } from './SwitchField.tsx';
import { type Settings, DEFAULT_TIMERS, hasDefaultTimers } from './settings.ts';

const PHASE_LIMITS = { min: 5, max: 1800 };
const AUTO_STOP_MAX = 3600;

type SettingsDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onChange: (change: Partial<Settings>) => void;
  timerStatus: ClockStatus;
  onResetTimer: () => void;
};

export function SettingsDialog(props: SettingsDialogProps) {
  const { isOpen, onClose, settings, onChange, timerStatus, onResetTimer } = props;
  const [isAskingToReset, setIsAskingToReset] = useState(false);

  const changeTimers = (change: Partial<Settings>) => {
    if (timerStatus === 'IDLE') onChange(change);
    else setIsAskingToReset(true);
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} aria-labelledby="settings-title" className="settings">
        <SheetHandle onClose={onClose} />
        <div className="flex min-h-0 flex-col">
          <header className="flex items-center justify-between border-b border-line px-6 py-4 max-[400px]:px-4">
            <h2 id="settings-title" className="text-xl/7.5 font-semibold">
              Settings
            </h2>
            <button
              type="button"
              aria-label="Close settings"
              onClick={onClose}
              className="icon-button size-8"
            >
              <CloseIcon className="size-3" />
            </button>
          </header>

          <div data-scroll className="grow overflow-y-auto px-6 py-2 max-[400px]:px-4">
            <div className="mt-2 mb-4 flex items-center justify-between">
              <h3 className="text-xl/7.5 font-medium">Timers</h3>
              <button
                type="button"
                aria-label="Reset timers"
                disabled={hasDefaultTimers(settings)}
                onClick={() => changeTimers(DEFAULT_TIMERS)}
                className="small-button"
              >
                Reset
              </button>
            </div>
            <DurationField
              title="Heating timer"
              help={
                <>
                  Time for your vaped material to heat up. Suggested value is{' '}
                  <Highlight>{DEFAULT_TIMERS.heatingTime}</Highlight> seconds.
                </>
              }
              value={settings.heatingTime}
              {...PHASE_LIMITS}
              onChange={(heatingTime) => changeTimers({ heatingTime })}
            />
            <DurationField
              title="Blaze timer"
              help={
                <>
                  Time for you to inhale. Inhale slowly and longer for better effect. Suggested value is{' '}
                  <Highlight>{DEFAULT_TIMERS.blazeTime}</Highlight> seconds.
                </>
              }
              value={settings.blazeTime}
              {...PHASE_LIMITS}
              onChange={(blazeTime) => changeTimers({ blazeTime })}
            />
            <DurationField
              title="Auto Stop timer"
              help="If turned on, timer is stopped after the given time limit."
              value={settings.autoStopTime}
              min={settings.heatingTime + settings.blazeTime}
              max={AUTO_STOP_MAX}
              onChange={(autoStopTime) => changeTimers({ autoStopTime })}
              isDisabled={!settings.autoStopTimer}
            >
              <input
                type="checkbox"
                aria-label="Use Auto Stop timer"
                checked={settings.autoStopTimer}
                onChange={(event) => onChange({ autoStopTimer: event.target.checked })}
                className="checkbox mr-3"
              />
            </DurationField>

            <h3 className="mt-8 mb-4 text-xl/7.5 font-medium">Features</h3>
            <SwitchField
              title="Screen Wake Lock"
              help="Prevents your device screen from dimming/locking when timer is running."
              isChecked={settings.screenWakeLock}
              onChange={(screenWakeLock) => onChange({ screenWakeLock })}
              isDisabled={!isWakeLockSupported()}
            />
            <SwitchField
              title="Vibrations"
              help={
                <>
                  Vibrates your device every time <Highlight>Blaze</Highlight> phase starts and when Auto Stop
                  ends the session.
                </>
              }
              isChecked={settings.vibrations}
              onChange={(vibrations) => onChange({ vibrations })}
              isDisabled={!isVibrationSupported()}
            />
          </div>

          <footer className="flex items-center justify-between border-t border-line px-6 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom)-0.75rem)] max-[400px]:px-4">
            <span className="text-xs">Version: {version}</span>
            <a href="https://github.com/slavikdenis/vape-timer" target="_blank" aria-label="Source on GitHub">
              <GithubIcon className="size-7.5 fill-white" />
            </a>
          </footer>
        </div>
      </Modal>

      <ResetTimerDialog
        isOpen={isAskingToReset}
        status={timerStatus}
        onCancel={() => setIsAskingToReset(false)}
        onConfirm={() => {
          onResetTimer();
          setIsAskingToReset(false);
        }}
      />
    </>
  );
}
