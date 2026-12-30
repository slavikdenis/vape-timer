import { CloseIcon, CloverIcon, PauseIcon, PlayIcon, PlusIcon, SettingsIcon } from '../ui/icons.tsx';
import { Ratio } from './Sheets.tsx';
import { type VariantProps, clock } from './model.ts';

const ROUNDS_SHOWN = 6;

/** E, Deck: profiles are the home screen. One tap starts one; the session is a track of rounds. */
export function VariantE({ app }: VariantProps) {
  const { timer, profile } = app;

  if (timer.status === 'idle') {
    return (
      <div className="ve">
        <header>
          <h1>Pick a session</h1>
          <button type="button" aria-label="About" onClick={() => app.setSheet('about')}>
            <CloverIcon className="size-6" />
          </button>
          <button type="button" aria-label="Settings" onClick={() => app.setSheet('settings')}>
            <SettingsIcon className="size-6" />
          </button>
        </header>
        <ul>
          {app.profiles.map((one) => (
            <li key={one.id}>
              <button
                type="button"
                className="ve-card"
                onClick={() => {
                  app.selectProfile(one.id);
                  timer.toggle();
                }}
              >
                <span className="ve-title">{one.name}</span>
                <PlayIcon className="size-7" />
                <span className="ve-times">
                  {one.heat} s heat, {one.blaze} s inhale
                </span>
                <Ratio profile={one} />
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="ve-card ve-new" onClick={() => app.setSheet('profiles')}>
              <PlusIcon className="size-4" /> New, import or export
            </button>
          </li>
        </ul>
      </div>
    );
  }

  const first = Math.max(0, timer.round - ROUNDS_SHOWN + 2);
  return (
    <div className="ve ve-player">
      <header>
        <h1>{profile.name}</h1>
        <button type="button" aria-label="End session" onClick={timer.reset}>
          <CloseIcon className="size-4.5" />
        </button>
      </header>

      <div className="ve-now">
        <p>{timer.status === 'paused' ? 'Paused' : timer.phase === 'heat' ? 'Heating' : 'Inhale'}</p>
        <b>{timer.left}</b>
      </div>

      <div className="ve-track">
        <p>
          <span>Round {timer.round + 1}</span>
          <span>{clock(timer.total)}</span>
        </p>
        <div>
          {Array.from({ length: ROUNDS_SHOWN }, (_, index) => first + index).map((round) => {
            const done = round < timer.round ? 1 : round > timer.round ? 0 : timer.roundProgress;
            const share = profile.heat / (profile.heat + profile.blaze);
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

      <button type="button" className="ve-pause" onClick={timer.toggle}>
        {timer.status === 'running' ? <PauseIcon className="size-6" /> : <PlayIcon className="size-6" />}
        {timer.status === 'running' ? 'Pause' : 'Resume'}
      </button>
    </div>
  );
}
