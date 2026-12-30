import { useEffect, useRef } from 'react';
import type { Background } from './model.ts';

/** The moving backgrounds. They take `--tone`, the colour of the current phase. */
export function Ambient({ kind }: { kind: Background }) {
  if (kind === 'Off') return null;
  if (kind === 'Aurora') {
    return (
      <div aria-hidden className="aurora">
        <i />
        <i />
        <i />
        <i />
      </div>
    );
  }
  return <Canvas key={kind} kind={kind} />;
}

function Canvas({ kind }: { kind: 'Embers' | 'Waves' }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const embers = Array.from({ length: 46 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.6 + Math.random() * 1.8,
      speed: 0.012 + Math.random() * 0.03,
      sway: Math.random() * 6.3,
    }));

    let frame = 0;
    const draw = (now: number) => {
      const ratio = Math.min(devicePixelRatio, 2);
      const { clientWidth: width, clientHeight: height } = canvas;
      if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
      if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const tone = getComputedStyle(canvas).color;
      const time = now / 1000;

      if (kind === 'Embers') {
        context.fillStyle = tone;
        for (const ember of embers) {
          const y = (((ember.y - time * ember.speed) % 1) + 1) % 1;
          context.globalAlpha = Math.sin(y * Math.PI) * 0.65;
          context.beginPath();
          const x = ember.x * width + Math.sin(time * 0.5 + ember.sway) * 14;
          context.arc(x, y * height, ember.size, 0, 6.3);
          context.fill();
        }
      } else {
        context.strokeStyle = tone;
        context.lineWidth = 1;
        for (let line = 0; line < 14; line++) {
          context.globalAlpha = 0.05 + line * 0.017;
          context.beginPath();
          for (let x = 0; x <= width + 8; x += 8) {
            const bend = Math.sin(x * 0.006 + time * 0.25 + line * 0.32) * 26;
            const ripple = Math.sin(x * 0.013 - time * 0.18 + line * 0.5) * 12;
            context.lineTo(x, height * (0.52 + line * 0.032) + bend + ripple);
          }
          context.stroke();
        }
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [kind]);

  return <canvas ref={ref} aria-hidden className="ambient-canvas" />;
}
