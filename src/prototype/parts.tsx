import type { ReactNode } from 'react';
import { type Prototype, clock } from './model.ts';

/** Pieces the round-two mixes share: one full ring per phase, D's light, E's track. */

const RADIUS = 110;

type RingProps = { share?: number; phase?: 'heat' | 'blaze'; width?: number };

/** One full circle per phase: it drains to nothing, then the next phase starts with a full one. */
export const Ring = ({ share = 1, phase = 'heat', width = 6 }: RingProps) => (
  <svg viewBox="0 0 240 240" fill="none" strokeWidth={width} className="hy-ring" aria-hidden>
    <g key={phase} stroke={`var(--${phase})`} className="hy-ring-phase">
      <circle cx={120} cy={120} r={RADIUS} opacity={0.16} />
      {share > 0.001 && (
        <circle
          cx={120}
          cy={120}
          r={RADIUS}
          pathLength={1}
          strokeDasharray={`${share} 2`}
          strokeLinecap={share < 1 ? 'round' : 'butt'}
          transform="rotate(-90 120 120)"
        />
      )}
    </g>
  </svg>
);

export function Track({ app, shown = 6 }: { app: Prototype; shown?: number }) {
  const { timer, profile } = app;
  const first = Math.max(0, timer.round - shown + 2);
  const share = profile.heat / (profile.heat + profile.blaze);

  return (
    <div className="hy-track">
      <p>
        <span>Round {timer.round + 1}</span>
        <span>{clock(timer.total)}</span>
      </p>
      <div>
        {Array.from({ length: shown }, (_, index) => first + index).map((round) => {
          const done = round < timer.round ? 1 : round > timer.round ? 0 : timer.roundProgress;
          return (
            <span key={round} className="ve-round">
              <i style={{ flexGrow: profile.heat }}>
                <u style={{ transform: `scaleX(${Math.min(1, done / share)})` }} />
              </i>
              <i style={{ flexGrow: profile.blaze }}>
                <u style={{ transform: `scaleX(${Math.max(0, (done - share) / (1 - share))})` }} />
              </i>
            </span>
          );
        })}
      </div>
    </div>
  );
}

type StageProps = { app: Prototype; children: ReactNode; className?: string };

export const Stage = ({ app, children, className = '' }: StageProps) => (
  <button
    type="button"
    aria-label={app.timer.status === 'running' ? 'Pause' : 'Start'}
    data-status={app.timer.status}
    onClick={app.timer.toggle}
    className={`hy-stage ${className}`}
  >
    {children}
  </button>
);
