import { version } from '../../package.json';
import { BackgroundView } from '../background/BackgroundView.tsx';
import { isWakeLockSupported } from '../device/useWakeLock.ts';
import { isVibrationSupported } from '../device/vibration.ts';
import { formatDuration } from '../timer/phases.ts';
import { Sheet } from '../ui/Sheet.tsx';
import { Stepper } from '../ui/Stepper.tsx';
import { GithubIcon } from '../ui/icons.tsx';
import { SwitchField } from './SwitchField.tsx';
import { type Settings, BACKGROUNDS, autoStopSteps } from './settings.ts';

type SettingsSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onChange: (change: Partial<Settings>) => void;
  /** Seconds in one round of the selected profile. */
  round: number;
};

export function SettingsSheet({ isOpen, onClose, settings, onChange, round }: SettingsSheetProps) {
  const { current, sooner, later } = autoStopSteps(settings.autoStopTime, round);
  const autoStopTo = (time: number | null) =>
    settings.autoStopTimer && time !== null ? () => onChange({ autoStopTime: time }) : null;

  return (
    <Sheet
      title="Settings"
      isOpen={isOpen}
      onClose={onClose}
      hasAurora={settings.background === 'aurora'}
      footer={
        <>
          <span className="text-xs">Version: {version}</span>
          <a href="https://github.com/slavikdenis/vape-timer" target="_blank" aria-label="Source on GitHub">
            <GithubIcon className="size-6" />
          </a>
        </>
      }
    >
      <fieldset className="mb-4">
        <legend className="py-2 text-sm text-ink/65">Background</legend>
        <div className="grid grid-cols-4 gap-2">
          {BACKGROUNDS.map((kind) => (
            <label key={kind} className="swatch">
              <input
                type="radio"
                name="background"
                checked={kind === settings.background}
                onChange={() => onChange({ background: kind })}
                className="sr-only"
              />
              <span className="swatch-view">{isOpen && <BackgroundView kind={kind} />}</span>
              {kind}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="rows">
        <SwitchField
          title="Auto Stop"
          isChecked={settings.autoStopTimer}
          onChange={(autoStopTimer) => onChange({ autoStopTimer })}
        >
          <Stepper
            label="Auto Stop after"
            value={formatDuration(current)}
            less={{ label: 'Stop sooner', onClick: autoStopTo(sooner) }}
            more={{ label: 'Stop later', onClick: autoStopTo(later) }}
          />
        </SwitchField>
        <SwitchField
          title="Keep the screen on"
          isChecked={settings.screenWakeLock}
          onChange={(screenWakeLock) => onChange({ screenWakeLock })}
          isSupported={isWakeLockSupported()}
        />
        <SwitchField
          title="Vibrate when it is time to inhale"
          isChecked={settings.vibrations}
          onChange={(vibrations) => onChange({ vibrations })}
          isSupported={isVibrationSupported()}
        />
      </div>
    </Sheet>
  );
}
