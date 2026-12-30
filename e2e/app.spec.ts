import { type Page, expect, test } from '@playwright/test';

declare global {
  interface Window {
    vibrations: VibratePattern[];
  }
}

const START = Date.UTC(2027, 0, 1);

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const totalTime = (page: Page) => page.getByRole('timer', { name: 'Total time' });
const duration = (page: Page, name: string) => page.getByRole('status', { name, exact: true });
const settings = (page: Page) => page.getByRole('dialog', { name: 'Settings' });

const open = async (page: Page) => {
  await page.goto('/');
  await page.clock.pauseAt(START + 60_000);
};

/** Jumps ahead without running the frames in between, like a phone that was busy or asleep. */
const pass = async (page: Page, ms: number) => {
  await page.clock.fastForward(ms);
  await page.clock.runFor(50);
};

const store = (page: Page, values: Record<string, number | boolean>) =>
  page.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, JSON.stringify(value));
  }, values);

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: START });
  await page.addInitScript(() => {
    window.vibrations = [];
    navigator.vibrate = (pattern) => {
      window.vibrations.push(pattern as VibratePattern);
      return true;
    };
  });
});

test('starts, pauses, resumes and resets', async ({ page }) => {
  await open(page);
  await button(page, 'Start timer').click();
  await pass(page, 10_000);
  await expect(totalTime(page)).toHaveText('00:10');
  await expect(page.getByText('heating phase', { exact: true })).toBeVisible();

  await button(page, 'Pause timer').click();
  await pass(page, 10_000);
  await expect(totalTime(page)).toHaveText('00:10');

  await button(page, 'Resume timer').click();
  await pass(page, 25_000);
  await expect(totalTime(page)).toHaveText('00:35');
  await expect(page.getByText('blaze phase', { exact: true })).toBeVisible();

  await button(page, 'Reset timer').click();
  await expect(button(page, 'Start timer')).toBeVisible();
});

test('changes timers, keeps them after a reload and runs with them', async ({ page }) => {
  await open(page);
  await button(page, 'Open settings').click();
  await button(page, 'Decrease Heating timer').click();
  await button(page, 'Decrease Heating timer').click();
  await button(page, 'Decrease Blaze timer').click();
  await expect(duration(page, 'Heating timer')).toHaveText('00:20');
  await expect(duration(page, 'Blaze timer')).toHaveText('00:10');

  await page.reload();
  await button(page, 'Open settings').click();
  await expect(duration(page, 'Heating timer')).toHaveText('00:20');
  await button(page, 'Close settings').click();
  await expect(settings(page)).toBeHidden();

  await button(page, 'Start timer').click();
  await pass(page, 22_000);
  await expect(page.getByText('blaze phase', { exact: true })).toBeVisible();
  await pass(page, 9_000);
  await expect(page.getByText('heating phase', { exact: true })).toBeVisible();
});

test('puts changed timers back to their defaults', async ({ page }) => {
  await store(page, { heatingTime: 20, blazeTime: 25 });
  await open(page);
  await button(page, 'Open settings').click();
  await expect(duration(page, 'Blaze timer')).toHaveText('00:25');

  await button(page, 'Reset timers').click();
  await expect(duration(page, 'Heating timer')).toHaveText('00:30');
  await expect(duration(page, 'Blaze timer')).toHaveText('00:15');
  await expect(button(page, 'Reset timers')).toBeDisabled();
});

test('auto stop can be switched on and ends the session', async ({ page }) => {
  await open(page);
  await button(page, 'Open settings').click();
  await expect(button(page, 'Increase Auto Stop timer')).toBeDisabled();
  await page.getByRole('checkbox', { name: 'Use Auto Stop timer' }).check();
  await button(page, 'Increase Auto Stop timer').click();
  await expect(duration(page, 'Auto Stop timer')).toHaveText('05:05');
  await button(page, 'Close settings').click();

  await button(page, 'Start timer').click();
  await pass(page, 304_000);
  await expect(button(page, 'Pause timer')).toBeVisible();
  await pass(page, 1_500);
  await expect(button(page, 'Start timer')).toBeVisible();
  await expect(page.getByText('Timer stopped')).toBeVisible();
  await pass(page, 3_000);
  await expect(page.getByText('Timer stopped')).toBeHidden();
});

for (const { vibrations, expected } of [
  { vibrations: true, expected: [300, [150, 10, 150]] },
  { vibrations: false, expected: [] },
]) {
  test(`with vibrations ${vibrations ? 'on' : 'off'}, blaze and auto stop ${vibrations ? 'vibrate' : 'are silent'}`, async ({
    page,
  }) => {
    await store(page, { heatingTime: 5, blazeTime: 5, autoStopTime: 10, autoStopTimer: true, vibrations });
    await open(page);
    await button(page, 'Start timer').click();
    await pass(page, 6_000);
    await pass(page, 4_500);
    await expect(page.getByText('Timer stopped')).toBeVisible();
    expect(await page.evaluate(() => window.vibrations)).toEqual(expected);
  });
}

for (const { state, answer, next } of [
  { state: 'running', answer: 'Reset the timer', next: 'Start timer' },
  { state: 'paused', answer: 'Cancel', next: 'Resume timer' },
]) {
  test(`asks before changing timers while ${state}; "${answer}" leads to "${next}"`, async ({ page }) => {
    await open(page);
    await button(page, 'Start timer').click();
    await pass(page, 5_000);
    if (state === 'paused') await button(page, 'Pause timer').click();

    await button(page, 'Open settings').click();
    await button(page, 'Increase Heating timer').click();
    const question = page.getByRole('alertdialog', { name: 'Changing timers' });
    await expect(question).toContainText(`currently ${state}`);
    await question.getByRole('button', { name: answer }).click();
    await expect(question).toBeHidden();
    await expect(duration(page, 'Heating timer')).toHaveText('00:30');

    await page.keyboard.press('Escape');
    await expect(settings(page)).toBeHidden();
    await expect(button(page, next)).toBeVisible();
  });
}

test('explains a setting on request', async ({ page }) => {
  await open(page);
  await button(page, 'Open settings').click();
  await button(page, 'About Blaze timer').click();
  await expect(page.getByText('Time for you to inhale.')).toBeVisible();
  await button(page, 'Close help').click();
  await expect(page.getByText('Time for you to inhale.')).toBeHidden();
});

test('works offline after the first visit', async ({ page, context }) => {
  await open(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Start timer').click();
  await pass(page, 3_000);
  await expect(totalTime(page)).toHaveText('00:03');
});

test('the icon keeps breathing evenly through pause, resume and a phase change', async ({ page }) => {
  await store(page, { heatingTime: 5, blazeTime: 5 });
  await open(page);
  await button(page, 'Start timer').click();
  await pass(page, 1_000);

  const breath = () =>
    page.evaluate(() => {
      const animation = document
        .getAnimations()
        .find((candidate) => (candidate as CSSAnimation).animationName === 'breathe');
      return { state: animation?.playState, time: Number(animation?.currentTime ?? 0) };
    });
  await expect.poll(async () => (await breath()).time).toBeGreaterThan(500);

  await button(page, 'Pause timer').click();
  const paused = await breath();
  expect(paused.state).toBe('paused');
  expect(paused.time).toBeGreaterThan(500);

  await button(page, 'Resume timer').click();
  await pass(page, 5_000);
  await expect(page.getByText('blaze phase', { exact: true })).toBeVisible();
  const afterPhaseChange = await breath();
  expect(afterPhaseChange.state).toBe('running');
  expect(afterPhaseChange.time).toBeGreaterThanOrEqual(paused.time);
});

test('the ring drains with the clock, holds while paused and refills for the next phase', async ({
  page,
}) => {
  await open(page);
  await button(page, 'Start timer').click();

  /** How far the end of the arc has travelled, as a share of the phase. */
  const drained = () =>
    page.evaluate(() => {
      const tip = document
        .getAnimations()
        .find((candidate) => (candidate as CSSAnimation).animationName === 'ring-tip');
      return tip?.effect?.getComputedTiming().progress ?? -1;
    });

  await pass(page, 15_000);
  expect(await drained()).toBeCloseTo(0.5, 1);

  await button(page, 'Pause timer').click();
  const paused = await drained();
  await expect(button(page, 'Resume timer')).toBeVisible();
  expect(await drained()).toBe(paused);

  await button(page, 'Resume timer').click();
  await pass(page, 16_000);
  await expect(page.getByText('blaze phase', { exact: true })).toBeVisible();
  expect(await drained()).toBeLessThan(0.2);
});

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

const boxOf = async (page: Page) => {
  const box = await settings(page).boundingBox();
  if (!box) throw new Error('settings are not visible');
  return box;
};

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
    expect(tops.at(-1)).toBeGreaterThan(sheet.y + sheet.height * 0.6);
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

test('settings fit a phone held sideways, with every field reachable', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto('/');
  await button(page, 'Open settings').click();
  await expect(settings(page)).toBeInViewport({ ratio: 1 });
  const vibrations = page.getByRole('switch', { name: 'Vibrations' });
  await vibrations.uncheck();
  await expect(vibrations).toBeInViewport({ ratio: 1 });
});

test('the reset button sits in the row of the timers title', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Open settings').click();
  await expect(settings(page)).toBeInViewport({ ratio: 1 });
  const title = (await page.getByRole('heading', { name: 'Timers', exact: true }).boundingBox())!;
  const reset = (await button(page, 'Reset timers').boundingBox())!;
  expect(reset.y + reset.height / 2).toBeCloseTo(title.y + title.height / 2, 0);
  expect(reset.width).toBeLessThan(100);
});

test('changing a timer does not move the buttons under the finger', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Open settings').click();
  await expect(settings(page)).toBeInViewport({ ratio: 1 });
  const increase = button(page, 'Increase Blaze timer');
  await increase.click();
  const before = await increase.boundingBox();
  await button(page, 'Reset timers').click();
  await increase.click();
  expect(await increase.boundingBox()).toEqual(before);
  await button(page, 'Reset timers').click();
  expect(await increase.boundingBox()).toEqual(before);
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
    await swipe(page, { x: 200, y: sheet.y + 20 }, 90, { steps: 3 });
    await expect(settings(page)).toBeHidden();
  });

  test('returns to its place when let go early', async ({ page }) => {
    const sheet = await openSettings(page);
    await swipe(page, { x: 200, y: sheet.y + 20 }, 90, { pauseMs: 200 });
    await expect.poll(async () => (await boxOf(page)).y).toBeCloseTo(sheet.y, 0);
    await expect(settings(page)).toBeVisible();
  });

  test('does not press the button the swipe started on', async ({ page }) => {
    await openSettings(page);
    const increase = (await button(page, 'Increase Heating timer').boundingBox())!;
    await swipe(page, { x: increase.x + 10, y: increase.y + 10 }, 60, { pauseMs: 200 });
    await expect(duration(page, 'Heating timer')).toHaveText('00:30');
    await expect(settings(page)).toBeVisible();
  });

  test('scrolls long content first', async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 420 });
    const sheet = await openSettings(page);
    const middle = { x: 200, y: sheet.y + 200 };
    const vibrations = page.getByRole('switch', { name: 'Vibrations' });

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

test('about explains the app while the timer keeps running', async ({ page }) => {
  await store(page, { heatingTime: 40, blazeTime: 10 });
  await open(page);
  await button(page, 'Start timer').click();
  await pass(page, 5_000);

  await button(page, 'About Vape Timer').click();
  const about = page.getByRole('dialog', { name: 'About' });
  await expect(about).toBeInViewport({ ratio: 1 });
  await expect(about.getByRole('listitem').filter({ hasText: 'Heating' })).toContainText('40 seconds');
  await expect(about.getByRole('listitem').filter({ hasText: 'Blaze' })).toContainText('10 seconds');

  await pass(page, 5_000);
  await button(page, 'Close about').click();
  await expect(about).toBeHidden();
  await expect(totalTime(page)).toHaveText('00:10');
});

test('says so when the browser cannot vibrate', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(navigator, 'vibrate');
    Reflect.deleteProperty(Navigator.prototype, 'vibrate');
  });
  await page.goto('/');
  await button(page, 'Open settings').click();

  const vibrations = page.getByRole('switch', { name: 'Vibrations' });
  await expect(vibrations).toBeDisabled();
  await expect(vibrations).not.toBeChecked();
  await expect(vibrations).toHaveAccessibleDescription('Not supported by this browser');
  await expect(page.getByText('Not supported by this browser')).toHaveCount(1);
});
