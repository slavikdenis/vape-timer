import { useState } from 'react';
import { version } from '../../package.json';
import { isWakeLockSupported } from '../device/useWakeLock.ts';
import { isVibrationSupported } from '../device/vibration.ts';
import type { ClockStatus } from '../timer/clock.ts';
import { Sheet } from '../ui/Sheet.tsx';
import { GithubIcon } from '../ui/icons.tsx';
import { DurationField } from './DurationField.tsx';
import { Highlight } from './InfoPopover.tsx';
import { ResetTimerDialog } from './ResetTimerDialog.tsx';
import { SwitchField } from './SwitchField.tsx';
import { type Settings, DEFAULT_TIMERS, hasDefaultTimers } from './settings.ts';

const PHASE_LIMITS = { min: 5, max: 1800 };
const AUTO_STOP_MAX = 3600;

type SettingsSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onChange: (change: Partial<Settings>) => void;
  timerStatus: ClockStatus;
  onResetTimer: () => void;
};

export function SettingsSheet(props: SettingsSheetProps) {
  const { isOpen, onClose, settings, onChange, timerStatus, onResetTimer } = props;
  const [isAskingToReset, setIsAskingToReset] = useState(false);

  const changeTimers = (change: Partial<Settings>) => {
    if (timerStatus === 'IDLE') onChange(change);
    else setIsAskingToReset(true);
  };

  return (
    <>
      <Sheet
        title="Settings"
        isOpen={isOpen}
        onClose={onClose}
        footer={
          <>
            <span className="text-xs">Version: {version}</span>
            <a href="https://github.com/slavikdenis/vape-timer" target="_blank" aria-label="Source on GitHub">
              <GithubIcon className="size-7.5 fill-white" />
            </a>
          </>
        }
      >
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
          isSupported={isWakeLockSupported()}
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
          isSupported={isVibrationSupported()}
        />
      </Sheet>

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
