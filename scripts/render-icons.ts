/** Renders the icons in `public/icons` from the drawings in `design`. Run with `bun run icons`. */
import { copyFile, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

/** `corner` is the radius as a share of the size; phones that cut icons themselves get full squares. */
const ICONS = [
  { file: 'icon-192.png', size: 192, corner: 0.22 },
  { file: 'icon-512.png', size: 512, corner: 0.22 },
  { file: 'maskable-512.png', size: 512, corner: 0 },
  { file: 'apple-touch-180.png', size: 180, corner: 0 },
];

const drawing = await readFile('design/app-icon.svg', 'base64');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const { file, size, corner } of ICONS) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<body style="margin:0"><img style="display:block;width:${size}px;border-radius:${corner * size}px" src="data:image/svg+xml;base64,${drawing}">`,
  );
  await page.locator('img').screenshot({ path: `public/icons/${file}`, omitBackground: true });
}
await browser.close();
await copyFile('design/favicon.svg', 'public/icons/favicon.svg');
