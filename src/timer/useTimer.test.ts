import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTimer } from './useTimer.ts';

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const setup = (stopAfterMs = Infinity) => {
    const onAutoStop = vi.fn();
    const hook = renderHook((props) => useTimer(props), { initialProps: { stopAfterMs, onAutoStop } });
    return { ...hook, onAutoStop };
  };

  it('starts, pauses, resumes and resets', () => {
    const { result } = setup();
    expect(result.current).toMatchObject({ status: 'IDLE', elapsedMs: 0 });

    act(() => result.current.start());
    expect(result.current.status).toBe('RUNNING');
    advance(10_000);
    act(() => result.current.pause());
    advance(10_000);
    expect(result.current.status).toBe('PAUSED');
    expect(result.current.elapsedMs).toBeCloseTo(10_000, -2);

    act(() => result.current.start());
    advance(5_000);
    expect(Math.round(result.current.elapsedMs / 1000)).toBe(15);

    act(() => result.current.reset());
    expect(result.current).toMatchObject({ status: 'IDLE', elapsedMs: 0 });
  });

  it('stays on real time when the browser delays its frames', () => {
    const { result } = setup();
    act(() => result.current.start());
    vi.setSystemTime(Date.now() + 60_000);
    advance(20);
    expect(Math.round(result.current.elapsedMs / 1000)).toBe(60);
  });

  it('resets once and reports it when the limit has passed', () => {
    const { result, onAutoStop } = setup(10_000);
    act(() => result.current.start());
    advance(9_900);
    expect(onAutoStop).not.toHaveBeenCalled();
    advance(1_000);
    expect(onAutoStop).toHaveBeenCalledTimes(1);
    expect(result.current).toMatchObject({ status: 'IDLE', elapsedMs: 0 });
  });

  it('calls the latest auto stop handler, not the one from the first render', () => {
    const { result, rerender, onAutoStop } = setup(1_000);
    act(() => result.current.start());
    const latest = vi.fn();
    rerender({ stopAfterMs: 1_000, onAutoStop: latest });
    advance(1_100);
    expect(latest).toHaveBeenCalledTimes(1);
    expect(onAutoStop).not.toHaveBeenCalled();
  });
});
