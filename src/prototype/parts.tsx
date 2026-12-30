import type { ReactNode } from 'react';
import { type Profile, type Prototype, clock } from './model.ts';

/** Pieces the round-two mixes share: A's ring, D's light, E's track. */

const RADIUS = 110;
const point = (share: number) => {
  const angle = share * 2 * Math.PI;
  return [120 + RADIUS * Math.sin(angle), 120 - RADIUS * Math.cos(angle)] as const;
};
const arc = (from: number, to: number) =>
  to > from
    ? `M${point(from).join(' ')}A${RADIUS} ${RADIUS} 0 ${to - from > 0.5 ? 1 : 0} 1 ${point(to).join(' ')}`
    : '';

type RingProps = { profile: Profile; at?: number; hasMarker?: boolean; width?: number; gap?: number };

export function Ring({ profile, at = 0, hasMarker = false, width = 5, gap = 0.016 }: RingProps) {
  const share = profile.heat / (profile.heat + profile.blaze);
  const heat = [gap, share - gap] as const;
  const blaze = [share + gap, 1 - gap] as const;
  const [x, y] = point(at);

  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      strokeLinecap="round"
      strokeWidth={width}
      className="hy-ring"
      aria-hidden
    >
      <path d={arc(...heat)} stroke="var(--heat)" opacity={0.22} />
      <path d={arc(...blaze)} stroke="var(--blaze)" opacity={0.22} />
      <path d={arc(Math.max(heat[0], at), heat[1])} stroke="var(--heat)" />
      <path d={arc(Math.max(blaze[0], at), blaze[1])} stroke="var(--blaze)" />
      {hasMarker && <circle r={width + 1.5} cx={x} cy={y} fill="#fff" />}
    </svg>
  );
}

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
