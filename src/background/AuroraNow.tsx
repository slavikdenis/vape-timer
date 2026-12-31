import { useRef } from 'react';
import { type Blob, type Color, paintBlobs } from './blobs.ts';
import { useAnimationLoop } from './useAnimationLoop.ts';

/** The blobs are soft, so a few pixels are enough; the browser smooths them when it scales them up. */
const SHORT_SIDE_PX = 40;
/** About 30 frames a second: enough for a slow drift, and easy on the battery. */
const PAUSE_MS = 30;

type Path = {
  radius: number;
  strength?: number;
  color: 'tone' | 'tint' | 'blend' | 'blue';
  /** Swings per second, sideways and up and down. No two match, so the pattern takes long to repeat. */
  pace: readonly [x: number, y: number];
  start: readonly [x: number, y: number];
};

const PATHS: Path[] = [
  // two wide, dim lights behind the others, so the gaps between those are never black
  { radius: 2.4, strength: 0.55, color: 'tone', pace: [0.007, 0.0061], start: [0.2, 0.7] },
  { radius: 2.4, strength: 0.55, color: 'blue', pace: [0.0083, 0.0061], start: [0.6, 0.2] },
  { radius: 1.04, color: 'tone', pace: [0.0126, 0.0162], start: [0.1, 0.62] },
  { radius: 0.95, color: 'blue', pace: [0.0102, 0.0132], start: [0.55, 0.05] },
  { radius: 0.84, color: 'blend', pace: [0.0156, 0.0114], start: [0.8, 0.4] },
  { radius: 0.76, color: 'tone', pace: [0.0138, 0.0186], start: [0.35, 0.85] },
  { radius: 0.7, color: 'tint', pace: [0.0174, 0.0144], start: [0.65, 0.2] },
  { radius: 0.64, color: 'blue', pace: [0.0198, 0.0174], start: [0.95, 0.7] },
];

const BLUE: Color = [111, 134, 255];

const toColor = (css: string) => (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as unknown as Color;

const halfway = (a: Color, b: Color): Color => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

const swing = (turns: number) => Math.sin(turns * 2 * Math.PI);

const draw = (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, seconds: number) => {
  const { clientWidth, clientHeight } = canvas;
  const scale = SHORT_SIDE_PX / Math.min(clientWidth, clientHeight);
  const width = Math.round(clientWidth * scale);
  const height = Math.round(clientHeight * scale);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const style = getComputedStyle(canvas);
  const tone = toColor(style.getPropertyValue('--tone'));
  const tint = toColor(style.getPropertyValue('--tint'));
  const colors = { tone, tint, blend: halfway(tone, tint), blue: BLUE };

  const blobs = PATHS.map(({ radius, strength, color, pace, start }): Blob => ({
    x: (swing(seconds * pace[0] + start[0]) * 0.46 * width) / SHORT_SIDE_PX,
    y: (swing(seconds * pace[1] + start[1]) * 0.46 * height) / SHORT_SIDE_PX,
    radius,
    strength,
    color: colors[color],
  }));

  const picture = context.createImageData(width, height);
  paintBlobs(picture, blobs, seconds);
  context.putImageData(picture, 0, 0);
};

/** Soft blobs in the colours of the phase that drift, run into each other and part again. */
export function AuroraNow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useAnimationLoop(ref, draw, PAUSE_MS);
  return <canvas ref={ref} aria-hidden className="aurora" />;
}
