import { describe, expect, it } from 'vitest';
import { type Blob, type Color, paintBlobs } from './blobs.ts';

const RED: Color = [255, 0, 0];
const BLUE: Color = [0, 0, 255];
const SIZE = 101;

const paint = (blobs: Blob[], seconds = 0) => {
  const picture = { width: SIZE, height: SIZE, data: new Uint8ClampedArray(SIZE * SIZE * 4) };
  paintBlobs(picture, blobs, seconds);
  return picture.data;
};

/** The center is where the current does not bend anything at 0 seconds. */
const center = (blobs: Blob[]) => {
  const start = ((SIZE * SIZE - 1) / 2) * 4;
  const [red, green, blue, alpha] = paint(blobs).slice(start, start + 4);
  return { red, green, blue, alpha: alpha! };
};

const left = (distance: number, color = RED): Blob => ({ x: -distance, y: 0, radius: 0.4, color });
const right = (distance: number, color = RED): Blob => ({ x: distance, y: 0, radius: 0.4, color });

describe('paintBlobs', () => {
  it('leaves the space between distant blobs empty', () => {
    expect(center([left(0.45), right(0.45)]).alpha).toBe(0);
  });

  it('joins blobs that come close: the gap gets fuller than two overlapping lights would make it', () => {
    const one = center([left(0.25)]).alpha / 255;
    const overlapping = 1 - (1 - one) ** 2;

    expect(center([left(0.25), right(0.25)]).alpha / 255).toBeGreaterThan(overlapping * 1.3);
  });

  it('paints a weaker blob dimmer', () => {
    const blob = { x: 0, y: 0, radius: 0.4, color: RED };
    const { alpha } = center([{ ...blob, strength: 0.5 }]);

    expect(alpha).toBeGreaterThan(0);
    expect(alpha).toBeLessThan(center([blob]).alpha / 2);
  });

  it('blends the colours where blobs meet', () => {
    const { red, green, blue } = center([left(0.2, RED), right(0.2, BLUE)]);

    expect(red).toBeCloseTo(blue!, -1);
    expect(red).toBeGreaterThan(100);
    expect(green).toBe(0);
  });

  it('changes the shape of a blob over time, even when it stays in place', () => {
    const blob = [{ x: 0, y: 0, radius: 0.4, color: RED }];

    expect(paint(blob, 5)).not.toEqual(paint(blob, 0));
  });
});
