import { useEffect, useEffectEvent, useState } from 'react';
import { IDLE, clockStatus, elapsedMs, pauseClock, startClock } from './clock.ts';

type TimerOptions = {
  stopAfterMs: number;
  onAutoStop: () => void;
};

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
      setNow(time);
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
      setClock((current) => pauseClock(current, time));
    },
    reset: () => setClock(IDLE),
  };
}
