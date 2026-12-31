// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Icon = { src: string; sizes: string; purpose?: string };

const { icons } = JSON.parse(readFileSync('public/manifest.json', 'utf8')) as { icons: Icon[] };

/** Width and height as the PNG header has them. */
const pngSize = (path: string) => {
  const file = readFileSync(path);
  return `${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`;
};

describe('app icons', () => {
  it.each(icons)('$src is a file of $sizes', ({ src, sizes }) => {
    expect(pngSize(`public${src}`)).toBe(sizes);
  });

  it('include a large one and one a phone can cut to its own shape', () => {
    expect(icons.map(({ sizes, purpose = 'any' }) => `${sizes} ${purpose}`)).toEqual(
      expect.arrayContaining(['512x512 any', '512x512 maskable']),
    );
  });

  it('linked in the page all exist', () => {
    const links =
      readFileSync('index.html', 'utf8').match(/(?<=(?:href|content)="[^"]*)\/icons\/[^"]+/g) ?? [];
    expect(links.length).toBeGreaterThan(2);
    expect(links.filter((link) => !existsSync(`public${link}`))).toEqual([]);
  });
});
