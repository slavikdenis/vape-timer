import { type VariantProps, clock } from './model.ts';

/** C, Flip: only type. The screen turns from dark to light the moment you should inhale. */
export function VariantC({ app }: VariantProps) {
  const { timer } = app;
  const isIdle = timer.status === 'idle';
  const word = { idle: 'ready', paused: 'paused', running: timer.phase === 'heat' ? 'wait' : 'inhale' }[
    timer.status
  ];

  return (
    <div className="vc">
      <header>
        <button type="button" onClick={() => app.setSheet('about')}>
          about
        </button>
        <span>{isIdle ? '' : clock(timer.total)}</span>
        <button type="button" onClick={() => app.setSheet('settings')}>
          settings
        </button>
      </header>

      <button type="button" className="vc-main" onClick={timer.toggle}>
        <em>{word}</em>
        <span className="vc-digits">
          {[...String(timer.left)].map((digit, index) => (
            <span key={index}>{digit}</span>
          ))}
        </span>
        <span className="vc-line">
          <i style={{ transform: `scaleX(${1 - timer.progress})` }} />
        </span>
        <span className="vc-hint">
          {isIdle ? 'tap to start' : timer.status === 'paused' ? 'tap to go on' : 'tap to pause'}
        </span>
      </button>

      <footer>
        {isIdle ? (
          <>
            {app.profiles.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === app.profile.id}
                onClick={() => app.selectProfile(id)}
              >
                {name.toLowerCase()}
              </button>
            ))}
            <button type="button" onClick={() => app.setSheet('profiles')}>
              edit
            </button>
          </>
        ) : (
          <button type="button" onClick={timer.reset}>
            reset
          </button>
        )}
      </footer>
    </div>
  );
}
