import { button, expect, pass, open, phase, store, test, totalTime, using } from './helpers.ts';

test('starts, pauses, resumes and resets', async ({ page }) => {
  await open(page);
  await expect(button(page, 'Reset timer')).toBeHidden();
  await button(page, 'Start timer').click();
  await pass(page, 10_100);
  await expect(totalTime(page)).toHaveText('0:10 total');
  await expect(page.getByRole('timer', { name: 'Time left in phase' })).toHaveText('19 s left');
  await expect(phase(page)).toHaveText('Heating');

  await button(page, 'Pause timer').click();
  await pass(page, 10_000);
  await expect(totalTime(page)).toHaveText('0:10 total');
  await expect(phase(page)).toHaveText('Paused');

  await button(page, 'Resume timer').click();
  await pass(page, 25_000);
  await expect(totalTime(page)).toHaveText('0:35 total');
  await expect(phase(page)).toHaveText('Inhale');

  await button(page, 'Reset timer').click();
  await expect(button(page, 'Start timer')).toBeVisible();
  await expect(totalTime(page)).toBeHidden();
});

for (const { vibrations, expected } of [
  { vibrations: true, expected: [300, [150, 10, 150]] },
  { vibrations: false, expected: [] },
]) {
  test(`with vibrations ${vibrations ? 'on' : 'off'}, inhale and auto stop ${vibrations ? 'vibrate' : 'are silent'}`, async ({
    page,
  }) => {
    await store(page, { ...using(5, 5), autoStopTime: 10, autoStopTimer: true, vibrations });
    await open(page);
    await button(page, 'Start timer').click();
    await pass(page, 6_000);
    await pass(page, 4_500);
    await expect(page.getByText('Timer stopped')).toBeVisible();
    await expect(button(page, 'Start timer')).toBeVisible();
    expect(await page.evaluate(() => window.vibrations)).toEqual(expected);

    await pass(page, 3_000);
    await expect(page.getByText('Timer stopped')).toBeHidden();
  });
}

test('ring and icon keep breathing evenly through pause, resume and a phase change', async ({ page }) => {
  await store(page, using(5, 5));
  await open(page);

  const breaths = () =>
    page.evaluate(() =>
      document
        .getAnimations()
        .filter((animation) => ['breathe', 'glow'].includes((animation as CSSAnimation).animationName))
        .map(({ playState, currentTime }) => ({ playState, time: Number(currentTime) })),
    );
  await expect.poll(async () => (await breaths())[0].time).toBeGreaterThan(500);

  await button(page, 'Start timer').click();
  await pass(page, 1_000);
  await button(page, 'Pause timer').click();
  const paused = await breaths();
  expect(paused.map(({ playState }) => playState)).toEqual(['paused', 'paused']);
  expect(Math.abs(paused[0].time - paused[1].time)).toBeLessThan(20);

  await button(page, 'Resume timer').click();
  await pass(page, 5_000);
  await expect(phase(page)).toHaveText('Inhale');
  const after = await breaths();
  expect(after.map(({ playState }) => playState)).toEqual(['running', 'running']);
  expect(after[0].time).toBeGreaterThanOrEqual(paused[0].time);
  expect(Math.abs(after[0].time - after[1].time)).toBeLessThan(20);
});

test('icons fade into each other when the timer starts, changes phase and pauses', async ({ page }) => {
  await store(page, using(5, 5));
  await open(page);
  await page.evaluate(() => {
    window.fades = [];
    document.addEventListener('transitionrun', ({ target, propertyName }) => {
      const icon = (target as Element).getAttribute('data-icon');
      if (icon && propertyName === 'opacity') window.fades.push(icon);
    });
  });
  const visibleIcons = () =>
    page
      .locator('.halo-icon svg')
      .evaluateAll((icons) =>
        icons
          .filter((icon) => Number(getComputedStyle(icon).opacity) > 0)
          .map((icon) => icon.getAttribute('data-icon')),
      );
  const expectFade = async (from: string, to: string) => {
    await expect.poll(visibleIcons).toEqual([to]);
    expect(await page.evaluate(() => window.fades.splice(0).sort())).toEqual([from, to].sort());
  };
  expect(await visibleIcons()).toEqual(['PLAY']);

  await button(page, 'Start timer').click();
  await expectFade('PLAY', 'HEATING');
  await pass(page, 5_100);
  await expectFade('HEATING', 'BLAZE');
  await button(page, 'Pause timer').click();
  await expectFade('BLAZE', 'PLAY');
});

test('the ring drains to nothing in each phase and holds while paused', async ({ page }) => {
  await open(page);
  /** What is left of the ring, 1 to 0. */
  const share = () =>
    page
      .locator('.ring-drain')
      .evaluate((ring) => Number(getComputedStyle(ring).getPropertyValue('--share')));
  expect(await share()).toBe(1);

  await button(page, 'Start timer').click();
  await pass(page, 15_000);
  expect(await share()).toBeCloseTo(0.5, 1);

  await button(page, 'Pause timer').click();
  const paused = await share();
  await expect(button(page, 'Resume timer')).toBeVisible();
  expect(await share()).toBe(paused);

  await button(page, 'Resume timer').click();
  await pass(page, 14_500);
  expect(await share()).toBeLessThan(0.05);

  await pass(page, 1_000);
  await expect(phase(page)).toHaveText('Inhale');
  expect(await share()).toBeGreaterThan(0.85);

  await button(page, 'Reset timer').click();
  expect(await share()).toBe(1);
});

test('times stay clear of the buttons on a phone held sideways', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await open(page);
  await button(page, 'Start timer').click();
  await pass(page, 1_000);
  const ring = (await button(page, 'Pause timer').boundingBox())!;
  const time = (await totalTime(page).boundingBox())!;
  const reset = (await button(page, 'Reset timer').boundingBox())!;
  expect(time.x).toBeGreaterThan(ring.x + ring.width);
  expect(ring.y + ring.height).toBeLessThanOrEqual(reset.y);
});

test('works offline after the first visit, with its own font', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Start timer').click();
  await pass(page, 3_000);
  await expect(totalTime(page)).toHaveText('0:03 total');
  expect(await page.evaluate(async () => (await document.fonts.load('16px Geist')).length)).toBeGreaterThan(
    0,
  );
});
