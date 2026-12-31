import { type RefObject, useEffect } from 'react';

type Frame = (canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, seconds: number) => void;

/**
 * Draws while the canvas is visible, on every frame or at most once per `pauseMs`. With reduced motion
 * the time stands still.
 */
export function useAnimationLoop(ref: RefObject<HTMLCanvasElement | null>, draw: Frame, pauseMs = 0) {
  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let drawnAt = -Infinity;

    const next = (now: number) => {
      const isVisible = canvas.clientWidth > 0 && canvas.clientHeight > 0;
      if (isVisible && now - drawnAt >= pauseMs) {
        drawnAt = now;
        draw(canvas, context, isStill ? 0 : now / 1000);
      }
      frame = requestAnimationFrame(next);
    };
    frame = requestAnimationFrame(next);
    return () => cancelAnimationFrame(frame);
  }, [ref, draw, pauseMs]);
}
