import { useEffect, useRef } from 'react';

type ProgressRingProps = {
  phaseMs: number;
  leftMs: number;
  isRunning: boolean;
  className: string;
};

const MAX_DRIFT_MS = 50;

/** Just over half of the ring, clockwise from the top: the overlap hides the seam between two halves. */
const HALF_RING = 'M83.656 8.012A77 77 0 1 1 85 162';
/** A line without length paints only its round cap. */
const END_CAP = 'M85 8h0';
/** Two degrees long, to lie over the edge of the right cover while that waits for its turn. */
const START_CAP = 'M85 8A77 77 0 0 1 87.687 8.047';

const Cover = () => (
  <>
    <path d={HALF_RING} className="stroke-page [stroke-width:11]" />
    <path d={HALF_RING} className="stroke-track" />
  </>
);

/**
 * Repainting an arc of changing length every frame makes its end wobble. Here the full ring stands
 * still, and two covers in the background colour turn over it, one per side, with a round cap at
 * their edge. Nothing is repainted, so the browser moves them off the main thread.
 */
export function ProgressRing({ phaseMs, leftMs, isRunning, className }: ProgressRingProps) {
  const ref = useRef<HTMLDivElement>(null);

  // the animation runs by itself; the clock corrects it after a phase change, a reset or a sleep
  useEffect(() => {
    const intoPhase = phaseMs - leftMs;
    for (const animation of ref.current?.getAnimations({ subtree: true }) ?? []) {
      const drift = Math.abs(Number(animation.currentTime) - intoPhase);
      if (drift > MAX_DRIFT_MS) animation.currentTime = intoPhase;
    }
  });

  const motion = {
    animationDuration: `${phaseMs}ms`,
    animationPlayState: isRunning ? 'running' : 'paused',
  };

  return (
    <div ref={ref} aria-hidden className={`ring-progress ${className}`}>
      <svg>
        <circle cx={85} cy={85} r={77} />
      </svg>
      <div className="left-0">
        <svg className="left-0 animate-ring-left" style={motion}>
          <Cover />
        </svg>
      </div>
      <div className="right-0">
        <svg className="right-0 animate-ring-right" style={motion}>
          <Cover />
        </svg>
      </div>
      <svg>
        <path d={START_CAP} />
      </svg>
      <svg className="animate-ring-tip" style={motion}>
        <path d={END_CAP} />
      </svg>
    </div>
  );
}
