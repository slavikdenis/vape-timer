import { useEffect, useEffectEvent, useState } from 'react';
import { type Clock, IDLE, clockStatus, elapsedMs, pauseClock, startClock } from './clock.ts';

/** The digits show whole seconds and CSS moves the rest, so rendering every frame would be waste. */
const UPDATES_PER_SECOND = 10;

type TimerOptions = {
  stopAfterMs: number;
  onAutoStop: () => void;
};

const step = (clock: Clock, time: number) => Math.floor((elapsedMs(clock, time) * UPDATES_PER_SECOND) / 1000);

export function useTimer({ stopAfterMs, onAutoStop }: TimerOptions) {
  const [clock, setClock] = useState(IDLE);
  const [now, setNow] = useState(0);
  const handleAutoStop = useEffectEvent(onAutoStop);

  useEffect(() => {
    if (clock.startedAt === null) return;

    const tick = () => {
      const time = Date.now();
      if (elapsedMs(clock, time) > stopAfterMs) {
        setClock(IDLE);
        handleAutoStop();
        return;
      }
      setNow((shown) => (step(clock, shown) === step(clock, time) ? shown : time));
      frame = requestAnimationFrame(tick);
    };
    let frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [clock, stopAfterMs]);

  return {
    status: clockStatus(clock),
    elapsedMs: elapsedMs(clock, now),
    start: () => {
      const time = Date.now();
      setNow(time);
      setClock((current) => startClock(current, time));
    },
    pause: () => {
      const time = Date.now();
      setNow(time);
      setClock((current) => pauseClock(current, time));
    },
    reset: () => setClock(IDLE),
  };
}
