import { CloverIcon, SettingsIcon } from '../ui/icons.tsx';
import { type VariantProps, clock } from './model.ts';

const WAVE = 'M0 12C100 0 200 0 300 12S500 24 600 12S800 0 900 12S1100 24 1200 12V40H0Z';

/** B, Tide: the whole screen is the timer. It fills while heating and drains while you inhale. */
export function VariantB({ app }: VariantProps) {
  const { profile, timer } = app;
  const isIdle = timer.status === 'idle';
  const level = isIdle ? 0.12 : timer.phase === 'heat' ? timer.progress : 1 - timer.progress;

  return (
    <div className="vb" data-status={timer.status}>
      <div className="vb-tide" style={{ transform: `translateY(${(1 - level) * 100}%)` }}>
        <svg viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden>
          <path d={WAVE} />
        </svg>
        <svg viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden>
          <path d={WAVE} />
        </svg>
      </div>

      <button type="button" className="vb-tap" onClick={timer.toggle}>
        <span className="vb-word">
          {isIdle
            ? 'Tap to start'
            : timer.status === 'paused'
              ? 'Paused'
              : timer.phase === 'heat'
                ? 'Heating'
                : 'Inhale'}
        </span>
        <b>{timer.left}</b>
      </button>

      <div className="vb-bar">
        <button type="button" className="vb-name" onClick={() => app.setSheet('profiles')}>
          {profile.name}
          <small>{isIdle ? `${profile.heat} / ${profile.blaze} s` : clock(timer.total)}</small>
        </button>
        {timer.status === 'paused' && (
          <button type="button" className="vb-reset" onClick={timer.reset}>
            Reset
          </button>
        )}
        <button type="button" aria-label="About" onClick={() => app.setSheet('about')}>
          <CloverIcon className="size-6" />
        </button>
        <button type="button" aria-label="Settings" onClick={() => app.setSheet('settings')}>
          <SettingsIcon className="size-6" />
        </button>
      </div>
    </div>
  );
}
