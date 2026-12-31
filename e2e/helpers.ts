import { type Page, expect, test as base } from '@playwright/test';

export { expect };

declare global {
  interface Window {
    vibrations: VibratePattern[];
    fades: string[];
  }
}

const START = Date.UTC(2027, 0, 1);

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.clock.install({ time: START });
    await page.addInitScript(() => {
      window.vibrations = [];
      navigator.vibrate = (pattern) => {
        window.vibrations.push(pattern as VibratePattern);
        return true;
      };
    });
    await use(page);
  },
});

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
export const dialog = (page: Page, name: string) => page.getByRole('dialog', { name, exact: true });
export const settings = (page: Page) => dialog(page, 'Settings');
export const totalTime = (page: Page) => page.getByRole('timer', { name: 'Total time' });
export const amount = (page: Page, name: string) => page.getByRole('status', { name, exact: true });
/** What a screen reader hears about the timer. */
export const phase = (page: Page) => page.getByRole('main').locator('> div > [role=status]');

/** Values as the app stores them, there before it starts. */
export const store = (page: Page, values: Record<string, unknown>) =>
  page.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(value));
    }
  }, values);

export const profile = (name: string, heatingTime: number, blazeTime: number) => ({
  id: name,
  name,
  heatingTime,
  blazeTime,
});
/** One own profile, already selected. */
export const using = (heatingTime: number, blazeTime: number) => ({
  profiles: [profile('Test', heatingTime, blazeTime)],
  profileId: 'Test',
});

/** Opens the app with its clock standing still. */
export const open = async (page: Page) => {
  await page.goto('/');
  await page.clock.pauseAt(START + 60_000);
};

/** Jumps ahead without running the frames in between, like a phone that was busy or asleep. */
export const pass = async (page: Page, ms: number) => {
  await page.clock.fastForward(ms);
  await page.clock.runFor(50);
};

export const boxOf = async (page: Page) => {
  const box = await settings(page).boundingBox();
  if (!box) throw new Error('settings are not visible');
  return box;
};
