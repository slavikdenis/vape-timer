import { useEffect, useRef } from 'react';

type ProgressRingProps = {
  phaseMs: number;
  leftMs: number;
  isRunning: boolean;
};

const MAX_DRIFT_MS = 50;

const RING = <circle cx={120} cy={120} r={110} />;
/** A line without length paints only its round cap. */
const CAP = <path d="M120 10h0" />;

/**
 * One full circle per phase, which drains to nothing. The arc is painted once and hidden by a mask;
 * changing its length instead would make its end wobble. Two caps round off what the mask cuts.
 */
export function ProgressRing({ phaseMs, leftMs, isRunning }: ProgressRingProps) {
  const ref = useRef<HTMLDivElement>(null);

  // the animation runs by itself; the clock corrects it after a phase change, a reset or a sleep
  useEffect(() => {
    const intoPhase = phaseMs - leftMs;
    for (const animation of ref.current?.getAnimations() ?? []) {
      const drift = Math.abs(Number(animation.currentTime) - intoPhase);
      if (drift > MAX_DRIFT_MS) animation.currentTime = intoPhase;
    }
  });

  return (
    <div aria-hidden className="ring-shape">
      <svg viewBox="0 0 240 240" className="opacity-16">
        {RING}
      </svg>
      <div className="ring-glow">
        <div
          ref={ref}
          className="ring-drain"
          style={{ animationDuration: `${phaseMs}ms`, animationPlayState: isRunning ? 'running' : 'paused' }}
        >
          <svg viewBox="0 0 240 240" className="ring-arc">
            {RING}
          </svg>
          <svg viewBox="0 0 240 240">{CAP}</svg>
          <svg viewBox="0 0 240 240" className="ring-tip">
            {CAP}
          </svg>
        </div>
      </div>
    </div>
  );
}
