import { FireIcon, PlayIcon, WindIcon } from '../ui/icons.tsx';
import { ProgressRing } from './ProgressRing.tsx';
import type { ClockStatus } from './clock.ts';
import { type phaseAt, formatDuration } from './phases.ts';

const PHASES = {
  HEATING: { word: 'Heating', Icon: FireIcon },
  BLAZE: { word: 'Inhale', Icon: WindIcon },
};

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
  const phase = PHASES[current.phase];
  const Icon = isRunning ? phase.Icon : PlayIcon;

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
          <Icon className={isRunning ? 'size-full' : 'ml-[7%] size-full'} />
        </span>
      </button>

      <p role="status" className="sr-only">
        {isActive && (isRunning ? phase.word : 'Paused')}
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
