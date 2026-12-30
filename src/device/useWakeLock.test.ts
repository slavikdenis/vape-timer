import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWakeLock } from './useWakeLock.ts';

describe('useWakeLock', () => {
  const release = vi.fn(async () => {});
  const request = vi.fn(async () => ({ release }));

  beforeEach(() => {
    release.mockClear();
    request.mockClear();
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request } });
  });
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'wakeLock');
  });

  const setup = async (active: boolean) => {
    const hook = renderHook((isActive) => useWakeLock(isActive), { initialProps: active });
    await act(async () => {});
    return hook;
  };

  it('holds the screen only while active', async () => {
    const { rerender } = await setup(false);
    expect(request).not.toHaveBeenCalled();

    rerender(true);
    await act(async () => {});
    expect(request).toHaveBeenCalledTimes(1);
    expect(release).not.toHaveBeenCalled();

    rerender(false);
    await act(async () => {});
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('asks again when the page becomes visible, because browsers drop the lock when it is hidden', async () => {
    await setup(true);
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('releases a lock that is granted after it is no longer wanted', async () => {
    const { unmount } = renderHook(() => useWakeLock(true));
    unmount();
    await act(async () => {});
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('does nothing where the browser has no wake lock', async () => {
    Reflect.deleteProperty(navigator, 'wakeLock');
    await setup(true);
    expect(request).not.toHaveBeenCalled();
  });
});
