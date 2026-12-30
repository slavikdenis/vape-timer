import { CircleButton } from '../ui/CircleButton.tsx';
import { FireIcon, PauseIcon, PlayIcon, ResetIcon, WindIcon } from '../ui/icons.tsx';
import { Breathing } from './Breathing.tsx';
import { ProgressRing } from './ProgressRing.tsx';
import type { ClockStatus } from './clock.ts';
import { type phaseAt, formatDuration } from './phases.ts';

const PHASES = {
  HEATING: { label: 'heating phase', Icon: FireIcon, ring: 'stroke-heat' },
  BLAZE: { label: 'blaze phase', Icon: WindIcon, ring: 'stroke-brand' },
};

type TimerFaceProps = {
  status: ClockStatus;
  elapsedMs: number;
  current: ReturnType<typeof phaseAt>;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
};

export function TimerFace({ status, elapsedMs, current, onStart, onPause, onReset }: TimerFaceProps) {
  if (status === 'IDLE') {
    return (
      <CircleButton
        aria-label="Start timer"
        onClick={onStart}
        className="size-[162px] animate-appear border-8 border-brand"
      >
        <Breathing>
          <PlayIcon className="ml-1.5 size-15" />
        </Breathing>
      </CircleButton>
    );
  }

  const isRunning = status === 'RUNNING';
  const { label, Icon, ring } = PHASES[current.phase];

  return (
    <div className="relative animate-appear">
      <div className="absolute -top-15 w-full text-center text-[15px]">
        <p className="opacity-60">total</p>
        <p role="timer" aria-label="Total time" className="font-mono text-lg/7 font-semibold">
          {formatDuration(elapsedMs / 1000)}
        </p>
      </div>

      <ProgressRing
        phaseMs={current.phaseMs}
        leftMs={current.leftMs}
        isRunning={isRunning}
        className={ring}
      />
      <div className="absolute inset-0 grid place-items-center">
        <Breathing isPaused={!isRunning}>
          <Icon className="size-15" />
        </Breathing>
      </div>

      <div className="absolute -bottom-15 w-full text-center text-[15px]">
        <p role="timer" aria-label="Time left in phase" className="font-mono text-lg/7 font-semibold">
          {formatDuration(current.leftMs / 1000)}
        </p>
        <p className="opacity-60">{label}</p>
      </div>

      <div className="absolute left-1/2 mt-2.5 flex -translate-x-1/2 gap-35 short:top-1/2 short:mt-0 short:-translate-y-1/2 short:gap-55">
        {isRunning ? (
          <CircleButton
            aria-label="Pause timer"
            onClick={onPause}
            className="size-15 border-3 border-brand-dark"
          >
            <PauseIcon className="size-7" />
          </CircleButton>
        ) : (
          <CircleButton
            aria-label="Resume timer"
            onClick={onStart}
            className="size-15 border-3 border-resume"
          >
            <PlayIcon className="ml-[3px] size-7.5" />
          </CircleButton>
        )}
        <CircleButton aria-label="Reset timer" onClick={onReset} className="size-15 border-3 border-danger">
          <ResetIcon className="size-6.5" />
        </CircleButton>
      </div>
    </div>
  );
}
