import { useEffect, useRef } from 'react';

type Draw = (context: CanvasRenderingContext2D, width: number, height: number, seconds: number) => void;

const EMBERS = Array.from({ length: 46 }, () => ({
  x: Math.random(),
  y: Math.random(),
  radius: 0.6 + Math.random() * 1.8,
  speed: 0.012 + Math.random() * 0.03,
  sway: Math.random() * 2 * Math.PI,
}));

const drawEmbers: Draw = (context, width, height, seconds) => {
  for (const { x, y, radius, speed, sway } of EMBERS) {
    const risen = (((y - seconds * speed) % 1) + 1) % 1;
    context.globalAlpha = Math.sin(risen * Math.PI) * 0.65;
    context.beginPath();
    context.arc(x * width + Math.sin(seconds * 0.5 + sway) * 14, risen * height, radius, 0, 2 * Math.PI);
    context.fill();
  }
};

const LINES = 14;
const LINE_STEP_PX = 8;

const drawWaves: Draw = (context, width, height, seconds) => {
  for (let line = 0; line < LINES; line++) {
    context.globalAlpha = 0.05 + line * 0.017;
    context.beginPath();
    for (let x = 0; x <= width + LINE_STEP_PX; x += LINE_STEP_PX) {
      const bend = Math.sin(x * 0.006 + seconds * 0.25 + line * 0.32) * 26;
      const ripple = Math.sin(x * 0.013 - seconds * 0.18 + line * 0.5) * 12;
      context.lineTo(x, height * (0.52 + line * 0.032) + bend + ripple);
    }
    context.stroke();
  }
};

const DRAW = { embers: drawEmbers, waves: drawWaves };
const MAX_PIXEL_RATIO = 2;

/** Draws in the colour of the current phase, which CSS fades from one to the next. */
export function Canvas({ kind }: { kind: keyof typeof DRAW }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;

    const draw = (now: number) => {
      const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO);
      const { clientWidth: width, clientHeight: height } = canvas;
      // setting the size also clears the canvas
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.scale(ratio, ratio);
      context.fillStyle = context.strokeStyle = getComputedStyle(canvas).color;
      DRAW[kind](context, width, height, isStill ? 0 : now / 1000);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [kind]);

  return <canvas ref={ref} aria-hidden className="background-canvas" />;
}
