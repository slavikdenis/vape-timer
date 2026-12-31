import { amount, button, dialog, expect, open, pass, store, test, totalTime, using } from './helpers.ts';

test('auto stop can be switched on, changed and ends the session', async ({ page }) => {
  await open(page);
  await button(page, 'Open settings').click();
  await expect(amount(page, 'Auto Stop after')).toHaveText('5:00');
  await expect(button(page, 'Stop later')).toBeDisabled();

  await page.getByRole('switch', { name: 'Auto Stop' }).check();
  await button(page, 'Stop later').click();
  await expect(amount(page, 'Auto Stop after')).toHaveText('5:30');
  await button(page, 'Close settings').click();

  await button(page, 'Start timer').click();
  await pass(page, 329_000);
  await expect(button(page, 'Pause timer')).toBeVisible();
  await pass(page, 1_500);
  await expect(button(page, 'Start timer')).toBeVisible();
});

test('auto stop is never shorter than one round', async ({ page }) => {
  await store(page, { ...using(40, 15), autoStopTime: 60, autoStopTimer: true });
  await open(page);
  await button(page, 'Open settings').click();
  await button(page, 'Stop sooner').click();
  await expect(amount(page, 'Auto Stop after')).toHaveText('0:55');
  await expect(button(page, 'Stop sooner')).toBeDisabled();
});

test('the background can be changed and is remembered', async ({ page }) => {
  await open(page);
  const screen = page.getByRole('main');
  await expect(screen.locator('> .aurora')).toBeAttached();

  await button(page, 'Open settings').click();
  await page.getByText('waves', { exact: true }).click();
  await expect(screen.locator('> canvas')).toBeAttached();
  await expect(screen.locator('> .aurora')).toHaveCount(0);

  await page.reload();
  await expect(screen.locator('> canvas')).toBeAttached();
  await button(page, 'Open settings').click();
  await expect(page.getByRole('radio', { name: 'waves' })).toBeChecked();
  await page.getByText('off', { exact: true }).click();
  await expect(screen.locator('> canvas')).toHaveCount(0);
});

test('says so when the browser cannot vibrate', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(navigator, 'vibrate');
    Reflect.deleteProperty(Navigator.prototype, 'vibrate');
  });
  await open(page);
  await button(page, 'Open settings').click();

  const vibrations = page.getByRole('switch', { name: /Vibrate/ });
  await expect(vibrations).toBeDisabled();
  await expect(vibrations).not.toBeChecked();
  await expect(vibrations).toHaveAccessibleDescription('Not supported by this browser');
  await expect(page.getByText('Not supported by this browser')).toHaveCount(1);
});

test('about explains the app while the timer keeps running', async ({ page }) => {
  await store(page, using(40, 10));
  await open(page);
  await button(page, 'Start timer').click();
  await pass(page, 5_000);

  await button(page, 'About Vape Timer').click();
  const about = dialog(page, 'About');
  await expect(about).toBeInViewport({ ratio: 1 });
  await expect(about.getByRole('listitem').filter({ hasText: 'Heating' })).toContainText(
    '40 seconds in Test',
  );
  await expect(about.getByRole('listitem').filter({ hasText: 'Inhale' })).toContainText('10 seconds in Test');

  await pass(page, 5_000);
  await button(page, 'Close about').click();
  await expect(about).toBeHidden();
  await expect(totalTime(page)).toHaveText('0:10 total');
});
