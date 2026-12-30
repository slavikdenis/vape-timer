import { useState } from 'react';
import { CloverIcon, PauseIcon, PlayIcon, SettingsIcon } from '../ui/icons.tsx';
import { type VariantProps, fullness, wordFor } from './model.ts';
import { Ring, Stage, Track } from './parts.tsx';
import { Ratio } from './Sheets.tsx';

/** H, Hearth: no orb edge, the ring glows from within; a panel below unfolds into the profile list. */
export function VariantH({ app }: VariantProps) {
  const { timer, profile, profiles } = app;
  const [isOpen, setIsOpen] = useState(false);
  const isIdle = timer.status === 'idle';

  return (
    <div className="hy hh" data-open={isOpen && isIdle}>
      <Stage app={app}>
        <span className="hh-glow" style={{ opacity: 0.12 + 0.88 * fullness(timer) }} />
        <Ring profile={profile} at={timer.roundProgress} hasMarker={!isIdle} width={3} gap={0.012} />
        <span className="hy-center">
          <small>{isIdle ? 'Tap to start' : wordFor(timer)}</small>
          <b>{timer.left}</b>
        </span>
      </Stage>

      <div className="hh-panel">
        {isIdle ? (
          <>
            <button
              type="button"
              className="hh-current"
              aria-expanded={isOpen}
              onClick={() => setIsOpen(!isOpen)}
            >
              <span>
                {profile.name}
                <small>
                  {profile.heat} s heat, {profile.blaze} s inhale
                </small>
              </span>
              <i aria-hidden>⌃</i>
            </button>
            <div className="hh-list">
              <ul>
                {profiles
                  .filter(({ id }) => id !== profile.id)
                  .map((one) => (
                    <li key={one.id}>
                      <button
                        type="button"
                        className="profile-row"
                        tabIndex={isOpen ? 0 : -1}
                        onClick={() => {
                          app.selectProfile(one.id);
                          setIsOpen(false);
                        }}
                      >
                        <span>{one.name}</span>
                        <span className="text-sm text-ink/60">
                          {one.heat} / {one.blaze} s
                        </span>
                        <Ratio profile={one} />
                      </button>
                    </li>
                  ))}
                <li>
                  <button
                    type="button"
                    className="profile-row"
                    tabIndex={isOpen ? 0 : -1}
                    onClick={() => app.setSheet('profiles')}
                  >
                    <span className="text-ink/70">New, import or export</span>
                  </button>
                </li>
              </ul>
            </div>
          </>
        ) : (
          <Track app={app} />
        )}
        <div className="hh-actions">
          <button type="button" aria-label="About" onClick={() => app.setSheet('about')}>
            <CloverIcon className="size-6" />
          </button>
          <button type="button" className="hh-main" onClick={timer.toggle}>
            {timer.status === 'running' ? <PauseIcon className="size-5" /> : <PlayIcon className="size-5" />}
            {{ idle: 'Start', running: 'Pause', paused: 'Resume' }[timer.status]}
          </button>
          {timer.status === 'paused' && (
            <button type="button" className="hh-end" onClick={timer.reset}>
              End
            </button>
          )}
          <button type="button" aria-label="Settings" onClick={() => app.setSheet('settings')}>
            <SettingsIcon className="size-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
