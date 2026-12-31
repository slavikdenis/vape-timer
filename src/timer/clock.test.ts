import { describe, expect, it } from 'vitest';
import { IDLE, clockStatus, elapsedMs, pauseClock, startClock } from './clock.ts';

describe('clock', () => {
  it('is idle at zero before it starts', () => {
    expect(clockStatus(IDLE)).toBe('IDLE');
    expect(elapsedMs(IDLE, 5_000)).toBe(0);
  });

  it('measures from the moment it started, however rarely it is read', () => {
    const clock = startClock(IDLE, 1_000);
    expect(clockStatus(clock)).toBe('RUNNING');
    expect(elapsedMs(clock, 601_000)).toBe(600_000);
  });

  it('stands still while paused and continues where it stopped', () => {
    const paused = pauseClock(startClock(IDLE, 0), 10_000);
    expect(clockStatus(paused)).toBe('PAUSED');
    expect(elapsedMs(paused, 99_000)).toBe(10_000);
    expect(elapsedMs(startClock(paused, 100_000), 105_000)).toBe(15_000);
  });

  it('keeps its first start when started twice', () => {
    expect(elapsedMs(startClock(startClock(IDLE, 0), 5_000), 10_000)).toBe(10_000);
  });

  it('never runs negative when the system time is set back', () => {
    expect(elapsedMs(startClock(IDLE, 10_000), 4_000)).toBe(0);
  });
});
