import { CloverIcon, FireIcon, PlayIcon, SettingsIcon, WindIcon } from '../ui/icons.tsx';
import { type VariantProps, clock } from './model.ts';
import { Ring } from './parts.tsx';

/** `?variant=A&words` shows the phase as a word instead of an icon. */
const hasWords = new URLSearchParams(location.search).has('words');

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

      <button
        type="button"
        aria-label={timer.status === 'running' ? 'Pause' : 'Start'}
        onClick={timer.toggle}
        data-status={timer.status}
        className="va-ring"
      >
        <Ring share={timer.share} phase={timer.phase} width={10} />
        <span className="va-center" data-words={hasWords}>
          {isIdle ? (
            <PlayIcon className="ml-2 size-16" />
          ) : (
            <>
              {hasWords ? (
                <small className="va-phase">{word}</small>
              ) : (
                <Icon role="img" aria-label={word} className="va-icon" />
              )}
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
