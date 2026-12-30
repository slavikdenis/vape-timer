import { useEffect, useRef } from 'react';
import { CloverIcon, PlusIcon, SettingsIcon } from '../ui/icons.tsx';
import { type VariantProps, clock, fullness, wordFor } from './model.ts';
import { Ring, Stage } from './parts.tsx';

/** G, Orbit: every profile is its own ring. Swipe the ring itself to change profile, tap to start. */
export function VariantG({ app }: VariantProps) {
  const { timer, profile, profiles } = app;
  const isIdle = timer.status === 'idle';
  const rail = useRef<HTMLDivElement>(null);
  const index = profiles.indexOf(profile);

  const show = (page: number) =>
    rail.current?.scrollTo({ left: page * rail.current.clientWidth, behavior: 'smooth' });

  useEffect(() => {
    // a profile picked in the sheet, not by swiping
    const element = rail.current;
    if (element && Math.round(element.scrollLeft / element.clientWidth) !== index) {
      element.scrollTo({ left: index * element.clientWidth });
    }
  }, [index]);

  return (
    <div className="hy hg" data-status={timer.status}>
      <header>
        <button type="button" aria-label="About" onClick={() => app.setSheet('about')}>
          <CloverIcon className="size-6" />
        </button>
        <button type="button" aria-label="Settings" onClick={() => app.setSheet('settings')}>
          <SettingsIcon className="size-6" />
        </button>
      </header>

      <div
        ref={rail}
        className="hg-rail"
        onScroll={({ currentTarget }) => {
          const page = profiles[Math.round(currentTarget.scrollLeft / currentTarget.clientWidth)];
          if (isIdle && page && page.id !== profile.id) app.selectProfile(page.id);
        }}
      >
        {profiles.map((one) => {
          const isCurrent = one.id === profile.id;
          return (
            <section key={one.id} data-current={isCurrent}>
              <Stage app={app}>
                <span
                  className="hg-fill"
                  style={{ transform: `scale(${isCurrent && !isIdle ? 0.4 + 0.6 * fullness(timer) : 0})` }}
                />
                <Ring
                  profile={one}
                  at={isCurrent ? timer.roundProgress : 0}
                  hasMarker={isCurrent && !isIdle}
                  width={9}
                  gap={0.026}
                />
                <span className="hy-center">
                  {isCurrent && !isIdle ? (
                    <>
                      <b>{timer.left}</b>
                      <small>{wordFor(timer)}</small>
                    </>
                  ) : (
                    <>
                      <strong>{one.name}</strong>
                      <small>
                        {one.heat} s heat, {one.blaze} s inhale
                      </small>
                    </>
                  )}
                </span>
              </Stage>
            </section>
          );
        })}
      </div>

      <div className="hy-lower">
        {isIdle ? (
          <div className="hg-dots">
            {profiles.map((one, page) => (
              <button
                key={one.id}
                type="button"
                aria-label={one.name}
                aria-pressed={page === index}
                onClick={() => show(page)}
              >
                <i />
              </button>
            ))}
            <button type="button" aria-label="All profiles" onClick={() => app.setSheet('profiles')}>
              <PlusIcon className="size-3.5" />
            </button>
          </div>
        ) : (
          <div className="hg-facts">
            <span>{profile.name}</span>
            <span>Round {timer.round + 1}</span>
            <span>{clock(timer.total)}</span>
            <button type="button" className="hy-pill" onClick={timer.reset}>
              End
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
