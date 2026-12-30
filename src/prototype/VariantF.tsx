import { useEffect, useRef } from 'react';
import { CloverIcon, PlayIcon, PlusIcon, SettingsIcon } from '../ui/icons.tsx';
import { type VariantProps, fullness, wordFor } from './model.ts';
import { Ring, Stage, Track } from './parts.tsx';
import { Ratio } from './Sheets.tsx';

/** F, Lantern: a light breathes inside the two-colour ring; profile cards slide along the bottom. */
export function VariantF({ app }: VariantProps) {
  const { timer, profile, profiles } = app;
  const isIdle = timer.status === 'idle';
  const deck = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = deck.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (card)
      deck.current?.scrollTo({
        left: card.offsetLeft - (deck.current.clientWidth - card.clientWidth) / 2,
        behavior: 'smooth',
      });
  }, [profile.id, isIdle]);

  return (
    <div className="hy hf">
      <header>
        <button type="button" aria-label="About" onClick={() => app.setSheet('about')}>
          <CloverIcon className="size-6" />
        </button>
        <button type="button" aria-label="Settings" onClick={() => app.setSheet('settings')}>
          <SettingsIcon className="size-6" />
        </button>
      </header>

      <Stage app={app}>
        <span className="hf-light" style={{ transform: `scale(${0.42 + 0.5 * fullness(timer)})` }} />
        <Ring profile={profile} at={timer.roundProgress} hasMarker={!isIdle} />
        <span className="hy-center">
          {isIdle ? (
            <PlayIcon className="ml-2 size-16" />
          ) : (
            <>
              <b>{timer.left}</b>
              <small>{wordFor(timer)}</small>
            </>
          )}
        </span>
      </Stage>

      <div className="hy-lower">
        {isIdle ? (
          <div className="hf-deck" ref={deck}>
            {profiles.map((one) => (
              <button
                key={one.id}
                type="button"
                aria-pressed={one.id === profile.id}
                className="hf-card"
                onClick={() => app.selectProfile(one.id)}
              >
                <span>{one.name}</span>
                <small>
                  {one.heat} / {one.blaze} s
                </small>
                <Ratio profile={one} />
              </button>
            ))}
            <button type="button" className="hf-card hf-more" onClick={() => app.setSheet('profiles')}>
              <PlusIcon className="size-4" />
              <small>New or import</small>
            </button>
          </div>
        ) : (
          <div className="hy-session">
            <Track app={app} />
            <button type="button" className="hy-pill" onClick={timer.reset}>
              End session
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
