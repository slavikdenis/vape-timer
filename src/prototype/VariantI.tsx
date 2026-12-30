import { CloverIcon, PlusIcon, SettingsIcon } from '../ui/icons.tsx';
import { type VariantProps, clock, fullness, wordFor } from './model.ts';
import { Ring, Stage } from './parts.tsx';

const RINGS_KEPT = 5;

/** I, Ripples: every finished round leaves a ripple around the light. Profiles are tiny rings. */
export function VariantI({ app }: VariantProps) {
  const { timer, profile, profiles } = app;
  const isIdle = timer.status === 'idle';

  return (
    <div className="hy hi">
      <header>
        <button type="button" aria-label="About" onClick={() => app.setSheet('about')}>
          <CloverIcon className="size-6" />
        </button>
        <p>{isIdle ? profile.name : `Round ${timer.round + 1}, ${clock(timer.total)}`}</p>
        <button type="button" aria-label="Settings" onClick={() => app.setSheet('settings')}>
          <SettingsIcon className="size-6" />
        </button>
      </header>

      <Stage app={app}>
        {Array.from({ length: Math.min(timer.round, RINGS_KEPT) }, (_, index) => (
          <span
            key={timer.round - index}
            className="hi-ripple"
            style={{ '--step': index + 1 } as React.CSSProperties}
          />
        ))}
        <span className="hi-ringbox">
          <Ring profile={profile} at={timer.roundProgress} hasMarker={!isIdle} width={7} gap={0.024} />
          <span className="hi-disc" style={{ transform: `scale(${0.3 + 0.56 * fullness(timer)})` }} />
          <span className="hy-center">
            <b>{timer.left}</b>
          </span>
        </span>
      </Stage>

      <div className="hy-lower">
        <p className="hi-word">{isIdle ? 'Tap to start' : wordFor(timer)}</p>
        {isIdle ? (
          <div className="hi-dock">
            {profiles.map((one) => (
              <button
                key={one.id}
                type="button"
                aria-pressed={one.id === profile.id}
                onClick={() => app.selectProfile(one.id)}
              >
                <span className="hi-mini">
                  <Ring profile={one} width={22} gap={0.055} />
                </span>
                {one.name}
              </button>
            ))}
            <button type="button" onClick={() => app.setSheet('profiles')}>
              <span className="hi-mini hi-add">
                <PlusIcon className="size-4" />
              </span>
              More
            </button>
          </div>
        ) : (
          <button type="button" className="hy-pill" onClick={timer.reset}>
            End session
          </button>
        )}
      </div>
    </div>
  );
}
