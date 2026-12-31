import { FireIcon, PlayIcon, WindIcon } from '../ui/icons.tsx';
import { ProgressRing } from './ProgressRing.tsx';
import type { ClockStatus } from './clock.ts';
import { type phaseAt, formatDuration } from './phases.ts';

const WORDS = { HEATING: 'Heating', BLAZE: 'Inhale' };
const ICONS = { PLAY: PlayIcon, HEATING: FireIcon, BLAZE: WindIcon };

const ACTIONS = { IDLE: 'Start timer', RUNNING: 'Pause timer', PAUSED: 'Resume timer' };

type HaloProps = {
  status: ClockStatus;
  elapsedMs: number;
  current: ReturnType<typeof phaseAt>;
  onStart: () => void;
  onPause: () => void;
};

/** The ring shows how much of the phase is left, the icon which phase it is. The ring is the button. */
export function Halo({ status, elapsedMs, current, onStart, onPause }: HaloProps) {
  const isRunning = status === 'RUNNING';
  const isActive = status !== 'IDLE';
  const shownIcon = isRunning ? current.phase : 'PLAY';

  return (
    <div className="halo" data-status={status}>
      <button
        type="button"
        aria-label={ACTIONS[status]}
        onClick={isRunning ? onPause : onStart}
        className="halo-button"
      >
        <ProgressRing phaseMs={current.phaseMs} leftMs={current.leftMs} isRunning={isRunning} />
        <span className="halo-icon">
          {/* all of them stay in place, so one can fade into the next */}
          {Object.entries(ICONS).map(([name, Icon]) => (
            <Icon key={name} data-icon={name} data-shown={name === shownIcon || undefined} />
          ))}
        </span>
      </button>

      <p role="status" className="sr-only">
        {isActive && (isRunning ? WORDS[current.phase] : 'Paused')}
      </p>
      {isActive && (
        <div className="halo-times">
          <p role="timer" aria-label="Time left in phase">
            {Math.floor(current.leftMs / 1000)} s left
          </p>
          <p role="timer" aria-label="Total time" className="text-sm text-white/55">
            {formatDuration(elapsedMs / 1000)} total
          </p>
        </div>
      )}
    </div>
  );
}
