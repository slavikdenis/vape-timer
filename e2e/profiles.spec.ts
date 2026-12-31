import type { Page } from '@playwright/test';
import { amount, button, dialog, expect, open, pass, phase, profile, store, test, using } from './helpers.ts';

const current = (page: Page) => page.getByRole('main').getByRole('button', { name: /^Profile: / });
const row = (page: Page, name: string) =>
  dialog(page, 'Profiles').getByRole('button', { name, exact: false }).first();

/** Stands in for the clipboard, which browsers guard in different ways. */
const withClipboard = (page: Page, text: string | null) =>
  page.addInitScript((initial) => {
    let content = initial;
    const guard = () => (content === null ? Promise.reject(new Error('denied')) : Promise.resolve(content));
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        readText: guard,
        writeText: async (next: string) => {
          await guard();
          content = next;
        },
      },
    });
  }, text);

test('a preset can be picked and sets the times', async ({ page }) => {
  await open(page);
  await expect(current(page)).toHaveText('Classic30 / 15');
  await current(page).click();
  await row(page, 'Final run').click();
  await expect(dialog(page, 'Profiles')).toBeHidden();
  await expect(current(page)).toHaveText('Final run205°40 / 10');

  await button(page, 'Start timer').click();
  await pass(page, 39_000);
  await expect(phase(page)).toHaveText('Heating');
  await pass(page, 2_000);
  await expect(phase(page)).toHaveText('Inhale');
});

test('times changed in version 1 come back as a profile', async ({ page }) => {
  await store(page, { heatingTime: 35, blazeTime: 20 });
  await open(page);
  await expect(current(page)).toHaveText('My timer35 / 20');
});

test('own profiles can be made, edited, kept and deleted', async ({ page }) => {
  await open(page);
  await current(page).click();
  await button(page, 'New profile').click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Evening');
  await button(page, 'Increase Heating').click();
  await button(page, 'Decrease Inhale').click();
  await expect(amount(page, 'Temperature')).toHaveText('none');
  await button(page, 'Increase Temperature').click();
  await button(page, 'Increase Temperature').click();
  await button(page, 'Save').click();
  await expect(current(page)).toHaveText('Evening185°35 / 10');

  await page.reload();
  await expect(current(page)).toHaveText('Evening185°35 / 10');
  await current(page).click();
  await expect(button(page, 'Edit Classic')).toBeHidden();
  await button(page, 'Edit Evening').click();
  await button(page, 'Increase Inhale').click();
  await button(page, 'Save').click();
  await expect(current(page)).toHaveText('Evening185°35 / 15');

  await button(page, 'Edit Evening').click();
  await button(page, 'Delete').click();
  await expect(page.getByText('Deleted Evening')).toBeVisible();
  await expect(current(page)).toHaveText('Classic30 / 15');
});

test('exported profiles can be imported on another device', async ({ page, context }) => {
  await store(page, { ...using(25, 10) });
  await withClipboard(page, '');
  await open(page);
  await current(page).click();
  await button(page, 'Export').click();
  await expect(page.getByText('Copied 1 profile')).toBeVisible();
  const text = await page.evaluate(() => navigator.clipboard.readText());

  const other = await context.browser()!.newPage();
  await withClipboard(other, text);
  await other.goto('/');
  await current(other).click();
  await expect(button(other, 'Export')).toBeDisabled();
  await button(other, 'Import').click();
  await expect(other.getByText('Added 1 profile')).toBeVisible();
  await expect(row(other, 'Test')).toContainText('25 / 10 s');
  await button(other, 'Import').click();
  await expect(other.getByText('You have these already')).toBeVisible();
  await other.close();
});

test('without clipboard access there is a field to copy from and paste into', async ({ page }) => {
  await store(page, using(25, 10));
  await withClipboard(page, null);
  await open(page);
  await current(page).click();
  await button(page, 'Export').click();
  const field = page.getByRole('textbox');
  await expect(field).toHaveValue(/"name": "Test"/);

  await field.fill('hello');
  await button(page, 'Import').click();
  await expect(page.getByText('There are no profiles in this text')).toBeVisible();
  await field.fill(
    JSON.stringify({ profiles: [{ name: 'Shared', heatingTime: 50, blazeTime: 10, temperature: 190 }] }),
  );
  await button(page, 'Import').click();
  await expect(row(page, 'Shared')).toContainText('190°');
});

for (const { answer, next, name } of [
  { answer: 'Keep going', next: 'Pause timer', name: /^Classic/ },
  { answer: 'End session', next: 'Start timer', name: /^Second run/ },
]) {
  test(`asks before a change of profile ends a session; "${answer}"`, async ({ page }) => {
    await open(page);
    await button(page, 'Start timer').click();
    await pass(page, 5_000);
    await current(page).click();
    await row(page, 'Second run').click();

    const question = page.getByRole('alertdialog', { name: 'End this session?' });
    await question.getByRole('button', { name: answer }).click();
    await expect(question).toBeHidden();
    if (answer === 'Keep going') await button(page, 'Close profiles').click();
    await expect(dialog(page, 'Profiles')).toBeHidden();
    await expect(current(page)).toHaveText(name);
    await expect(button(page, next)).toBeVisible();
  });
}

test('a long name fits a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  const long = 'My very long evening profile';
  await store(page, { profiles: [profile(long, 1800, 1800)], profileId: long });
  await open(page);
  await expect(current(page)).toBeInViewport({ ratio: 1 });
  await current(page).click();
  await expect(button(page, `Edit ${long}`)).toBeInViewport({ ratio: 1 });
});
