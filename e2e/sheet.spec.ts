import type { Page } from '@playwright/test';
import { amount, boxOf, button, expect, settings, store, test } from './helpers.ts';

/** Position, size and opacity of the settings, sampled until they are gone. */
const watchClosing = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ top: number; opacity: number }[]>((resolve) => {
        const dialog = document.querySelector('dialog[open]');
        const seen: { top: number; opacity: number }[] = [];
        const observe = () => {
          if (!dialog?.checkVisibility()) return resolve(seen);
          seen.push({
            top: Math.round(dialog.getBoundingClientRect().top),
            opacity: Number(getComputedStyle(dialog).opacity),
          });
          setTimeout(observe, 10);
        };
        observe();
      }),
  );

for (const close of ['the close button', 'Escape']) {
  test(`on a narrow screen settings are a bottom sheet that slides down when closed with ${close}`, async ({
    page,
  }) => {
    await page.goto('/');
    await button(page, 'Open settings').click();
    await expect(settings(page)).toBeInViewport({ ratio: 1 });

    const { width, height } = page.viewportSize()!;
    await expect.poll(async () => (await boxOf(page)).y + (await boxOf(page)).height).toBeCloseTo(height, 0);
    const sheet = await boxOf(page);
    expect(sheet.width).toBeCloseTo(width, 0);
    expect(sheet.y).toBeGreaterThan(height * 0.1);

    const closing = watchClosing(page);
    if (close === 'Escape') await page.keyboard.press('Escape');
    else await button(page, 'Close settings').click();

    const tops = (await closing).map(({ top }) => top);
    expect(tops).toEqual(tops.toSorted((a, b) => a - b));
    expect(tops.some((top) => top > sheet.y + sheet.height * 0.1 && top < sheet.y + sheet.height * 0.6)).toBe(
      true,
    );
    expect(tops.at(-1)).toBeGreaterThan(sheet.y + sheet.height * 0.4);
  });
}

test('on a wide screen settings are a centered modal that fades out', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await button(page, 'Open settings').click();
  await expect(settings(page)).toHaveCSS('opacity', '1');

  const modal = await boxOf(page);
  expect(modal.x + modal.width / 2).toBeCloseTo(640, 0);
  expect(modal.y + modal.height / 2).toBeCloseTo(400, 0);
  expect(modal.width).toBeLessThan(500);

  const closing = watchClosing(page);
  await button(page, 'Close settings').click();
  expect((await closing).some(({ opacity }) => opacity > 0.1 && opacity < 0.9)).toBe(true);
});

test('settings opened again while they close stay open', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Open settings').click();
  await expect(settings(page)).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => {
    document.querySelector<HTMLElement>('[aria-label="Close settings"]')?.click();
    document.querySelector<HTMLElement>('[aria-label="Open settings"]')?.click();
  });
  await page.waitForTimeout(500);
  await expect(settings(page)).toBeInViewport({ ratio: 1 });
});

test('settings fit a phone held sideways, with every field reachable', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto('/');
  await button(page, 'Open settings').click();
  await expect(settings(page)).toBeInViewport({ ratio: 1 });
  const vibrations = page.getByRole('switch', { name: /Vibrate/ });
  await vibrations.uncheck();
  await expect(vibrations).toBeInViewport({ ratio: 1 });
});

test('the gesture bar of a phone adds little space below the settings', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can pretend to have a gesture bar');
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 24 } });
  await page.goto('/');
  await button(page, 'Open settings').click();
  await expect(settings(page)).toBeInViewport({ ratio: 1 });

  const sheet = await boxOf(page);
  const link = (await page.getByRole('link', { name: 'Source on GitHub' }).boundingBox())!;
  const gap = sheet.y + sheet.height - (link.y + link.height);
  expect(gap).toBeGreaterThanOrEqual(8);
  expect(gap).toBeLessThanOrEqual(12);
});

test.describe('swiping the settings sheet', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'touch input needs the Chromium protocol');

  /** Drags one finger down (or up, when negative) and calls `beforeRelease` while it still touches. */
  const swipe = async (
    page: Page,
    from: { x: number; y: number },
    distance: number,
    options: SwipeOptions = {},
  ) => {
    const { steps = 10, pauseMs = 0, beforeRelease } = options;
    const client = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
      client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: y === undefined ? [] : [{ x: from.x, y }],
      });

    await touch('touchStart', from.y);
    for (let step = 1; step <= steps; step++) {
      await touch('touchMove', from.y + (distance * step) / steps);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(pauseMs);
    await beforeRelease?.();
    await touch('touchEnd');
  };
  type SwipeOptions = { steps?: number; pauseMs?: number; beforeRelease?: () => Promise<void> };

  const openSettings = async (page: Page) => {
    await page.goto('/');
    await button(page, 'Open settings').click();
    await expect(settings(page)).toBeInViewport({ ratio: 1 });
    const { height } = page.viewportSize()!;
    await expect.poll(async () => (await boxOf(page)).y + (await boxOf(page)).height).toBeCloseTo(height, 0);
    return boxOf(page);
  };

  test('follows the finger and closes when pulled far enough', async ({ page }) => {
    const sheet = await openSettings(page);
    await swipe(page, { x: 200, y: sheet.y + 100 }, sheet.height * 0.5, {
      pauseMs: 200,
      beforeRelease: async () => {
        expect((await boxOf(page)).y).toBeCloseTo(sheet.y + sheet.height * 0.5, -1);
      },
    });
    await expect(settings(page)).toBeHidden();
    await expect(button(page, 'Start timer')).toBeVisible();

    await button(page, 'Open settings').click();
    await expect.poll(async () => (await boxOf(page)).y).toBeCloseTo(sheet.y, 0);
  });

  test('closes on a short flick', async ({ page }) => {
    const sheet = await openSettings(page);
    await swipe(page, { x: 200, y: sheet.y + 20 }, 180, { steps: 3 });
    await expect(settings(page)).toBeHidden();
  });

  test('returns to its place when let go early', async ({ page }) => {
    const sheet = await openSettings(page);
    await swipe(page, { x: 200, y: sheet.y + 20 }, 90, { pauseMs: 200 });
    await expect.poll(async () => (await boxOf(page)).y).toBeCloseTo(sheet.y, 0);
    await expect(settings(page)).toBeVisible();
  });

  test('does not press the button the swipe started on', async ({ page }) => {
    await store(page, { autoStopTimer: true });
    await openSettings(page);
    const increase = (await button(page, 'Stop later').boundingBox())!;
    await swipe(page, { x: increase.x + 10, y: increase.y + 10 }, 60, { pauseMs: 200 });
    await expect(amount(page, 'Auto Stop after')).toHaveText('5:00');
    await expect(settings(page)).toBeVisible();
  });

  test('scrolls long content first', async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 420 });
    const sheet = await openSettings(page);
    const middle = { x: 200, y: sheet.y + 200 };
    const vibrations = page.getByRole('switch', { name: /Vibrate/ });

    await swipe(page, middle, -150, { pauseMs: 100 });
    await expect(vibrations).toBeInViewport({ ratio: 1 });
    await swipe(page, { ...middle, y: middle.y - 50 }, 100, { pauseMs: 200 });
    await expect(settings(page)).toBeVisible();
    expect((await boxOf(page)).y).toBeCloseTo(sheet.y, 0);
  });

  test('leaves the modal of a wide screen alone', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/');
    await button(page, 'Open settings').click();
    await expect(settings(page)).toHaveCSS('opacity', '1');
    const modal = await boxOf(page);
    await swipe(page, { x: 512, y: modal.y + 40 }, 300);
    await expect(settings(page)).toBeVisible();
  });
});
