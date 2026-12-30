/** Elapsed time comes from timestamps, never from counting ticks: browsers delay and skip ticks. */
export type Clock = { startedAt: number | null; bankedMs: number };

export type ClockStatus = 'IDLE' | 'RUNNING' | 'PAUSED';

export const IDLE: Clock = { startedAt: null, bankedMs: 0 };

export const elapsedMs = ({ startedAt, bankedMs }: Clock, now: number) =>
  startedAt === null ? bankedMs : bankedMs + Math.max(0, now - startedAt);

export const startClock = (clock: Clock, now: number): Clock =>
  clock.startedAt === null ? { ...clock, startedAt: now } : clock;

export const pauseClock = (clock: Clock, now: number): Clock => ({
  startedAt: null,
  bankedMs: elapsedMs(clock, now),
});

export function clockStatus({ startedAt, bankedMs }: Clock): ClockStatus {
  if (startedAt !== null) return 'RUNNING';
  return bankedMs > 0 ? 'PAUSED' : 'IDLE';
}
