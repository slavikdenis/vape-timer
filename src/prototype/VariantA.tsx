import { CloverIcon, PlayIcon, SettingsIcon } from '../ui/icons.tsx';
import { type VariantProps, clock } from './model.ts';

const RADIUS = 100;
const point = (share: number) => {
  const angle = share * 2 * Math.PI;
  return `${120 + RADIUS * Math.sin(angle)} ${120 - RADIUS * Math.cos(angle)}`;
};
const arc = (from: number, to: number) =>
  to > from ? `M${point(from)}A${RADIUS} ${RADIUS} 0 ${to - from > 0.5 ? 1 : 0} 1 ${point(to)}` : '';

/** A, Halo: one ring shows the whole round, so you see the inhale coming. The ring is the button. */
export function VariantA({ app }: VariantProps) {
  const { profile, timer } = app;
  const share = profile.heat / (profile.heat + profile.blaze);
  const gap = 0.016;
  const heat = [gap, share - gap] as const;
  const blaze = [share + gap, 1 - gap] as const;
  const at = timer.roundProgress;
  const isIdle = timer.status === 'idle';

  return (
    <div className="va">
      <button type="button" className="va-profile" onClick={() => app.setSheet('profiles')}>
        {profile.name}
        <span>
          {profile.heat} / {profile.blaze}
        </span>
      </button>

      <button
        type="button"
        aria-label={timer.status === 'running' ? 'Pause' : 'Start'}
        onClick={timer.toggle}
        data-status={timer.status}
        className="va-ring"
      >
        <svg viewBox="0 0 240 240" fill="none" strokeLinecap="round">
          <g strokeWidth={5} opacity={0.2}>
            <path d={arc(...heat)} stroke="var(--heat)" />
            <path d={arc(...blaze)} stroke="var(--blaze)" />
          </g>
          <g strokeWidth={5}>
            <path d={arc(Math.max(heat[0], at), heat[1])} stroke="var(--heat)" />
            <path d={arc(Math.max(blaze[0], at), blaze[1])} stroke="var(--blaze)" />
          </g>
          {!isIdle && (
            <circle r={6.5} cx={point(at).split(' ')[0]} cy={point(at).split(' ')[1]} fill="#fff" />
          )}
        </svg>
        <span className="va-center">
          {isIdle ? (
            <PlayIcon className="ml-2 size-16" />
          ) : (
            <>
              <small>
                {timer.status === 'paused' ? 'Paused' : timer.phase === 'heat' ? 'Heating' : 'Inhale'}
              </small>
              <b>{timer.left}</b>
              <small>{clock(timer.total)}</small>
            </>
          )}
        </span>
      </button>

      <div className="va-bar">
        <button type="button" aria-label="About" onClick={() => app.setSheet('about')}>
          <CloverIcon className="size-6" />
        </button>
        <button
          type="button"
          className="va-reset"
          data-shown={!isIdle}
          disabled={isIdle}
          onClick={timer.reset}
        >
          Reset
        </button>
        <button type="button" aria-label="Settings" onClick={() => app.setSheet('settings')}>
          <SettingsIcon className="size-6" />
        </button>
      </div>
    </div>
  );
}
