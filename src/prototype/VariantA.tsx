import { CloverIcon, FireIcon, PlayIcon, SettingsIcon, WindIcon } from '../ui/icons.tsx';
import { type VariantProps, clock } from './model.ts';
import { Ring } from './parts.tsx';

/** `?variant=A&tip` lets the countdown travel with the end of the ring instead of standing below it. */
const isAtTip = new URLSearchParams(location.search).has('tip');

/** A, Halo: a big ring that drains once per phase, with the countdown inside. The ring is the button. */
export function VariantA({ app }: VariantProps) {
  const { profile, timer } = app;
  const isIdle = timer.status === 'idle';
  const isPaused = timer.status === 'paused';
  const word = isPaused ? 'Paused' : timer.phase === 'heat' ? 'Heating' : 'Inhale';
  const Icon = isPaused ? PlayIcon : timer.phase === 'heat' ? FireIcon : WindIcon;

  return (
    <div className="va">
      <button type="button" className="va-profile" onClick={() => app.setSheet('profiles')}>
        {profile.name}
        <span>
          {profile.heat} / {profile.blaze}
        </span>
      </button>

      <div className="va-stage">
        <button
          type="button"
          aria-label={timer.status === 'running' ? 'Pause' : 'Start'}
          onClick={timer.toggle}
          data-status={timer.status}
          className="va-ring"
        >
          <Ring share={timer.share} phase={timer.phase} width={10} />
          <span className="va-center">
            {isIdle ? (
              <PlayIcon className="ml-2 size-16" />
            ) : (
              <>
                <Icon className="va-icon" />
                <span className="va-word">{word}</span>
              </>
            )}
          </span>
        </button>
        {!isIdle && isAtTip && (
          <span className="va-tip" style={{ '--angle': `${timer.share}turn` } as React.CSSProperties}>
            {timer.left}
          </span>
        )}
        {!isIdle && (
          <p className="va-times">
            {!isAtTip && <span>{timer.left} s left</span>}
            <span>{clock(timer.total)} total</span>
          </p>
        )}
      </div>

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
