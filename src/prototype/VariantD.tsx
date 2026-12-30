import { CloverIcon, PauseIcon, PlayIcon, ResetIcon, SettingsIcon } from '../ui/icons.tsx';
import type { VariantProps } from './model.ts';

const ease = (share: number) => (1 - Math.cos(share * Math.PI)) / 2;

/** D, Breath: an orb swells while it heats and empties as you inhale. Follow it, no need to read. */
export function VariantD({ app }: VariantProps) {
  const { timer, profiles, profile } = app;
  const isIdle = timer.status === 'idle';
  const size = isIdle
    ? 0.62
    : timer.phase === 'heat'
      ? 0.5 + 0.5 * ease(timer.progress)
      : 1 - 0.5 * ease(timer.progress);
  const index = profiles.indexOf(profile);
  const turn = (by: number) =>
    app.selectProfile(profiles[(index + by + profiles.length) % profiles.length].id);

  return (
    <div className="vd" data-status={timer.status}>
      <button
        type="button"
        aria-label={timer.status === 'running' ? 'Pause' : 'Start'}
        className="vd-stage"
        onClick={timer.toggle}
      >
        <span className="vd-limit" />
        <span className="vd-limit vd-limit-small" />
        <span className="vd-orb" style={{ transform: `scale(${size})` }}>
          <i />
        </span>
        {!isIdle && <b>{timer.left}</b>}
      </button>

      <p className="vd-word">
        {isIdle
          ? 'Tap the light to begin'
          : timer.status === 'paused'
            ? 'Paused'
            : timer.phase === 'heat'
              ? 'Let it warm up'
              : 'Breathe in, slowly'}
      </p>

      <div className="vd-profiles" data-shown={isIdle}>
        <button type="button" aria-label="Previous profile" onClick={() => turn(-1)}>
          ‹
        </button>
        <button type="button" className="vd-name" onClick={() => app.setSheet('profiles')}>
          {profile.name}
          <small>
            {profile.heat} s warm, {profile.blaze} s in
          </small>
        </button>
        <button type="button" aria-label="Next profile" onClick={() => turn(1)}>
          ›
        </button>
      </div>

      <nav className="vd-dock">
        <button type="button" aria-label="About" onClick={() => app.setSheet('about')}>
          <CloverIcon className="size-5.5" />
        </button>
        <button
          type="button"
          aria-label={timer.status === 'running' ? 'Pause' : 'Play'}
          onClick={timer.toggle}
        >
          {timer.status === 'running' ? <PauseIcon className="size-6" /> : <PlayIcon className="size-6" />}
        </button>
        {!isIdle && (
          <button type="button" aria-label="Reset" onClick={timer.reset}>
            <ResetIcon className="size-5.5" />
          </button>
        )}
        <button type="button" aria-label="Settings" onClick={() => app.setSheet('settings')}>
          <SettingsIcon className="size-5.5" />
        </button>
      </nav>
    </div>
  );
}
