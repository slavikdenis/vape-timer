import { useEffect, useEffectEvent, useRef } from 'react';

const CLOSE_AT_SHARE = 0.35;
const FLICK_PX_PER_MS = 0.4;
const FLICK_WINDOW_MS = 100;

type Point = { y: number; time: number };

const recent = (trail: Point[], now: number) => trail.filter(({ time }) => now - time <= FLICK_WINDOW_MS);

/** Speed over the last moments: a single touch event is too noisy, and a finger that stopped has none. */
function speedAt(trail: Point[], now: number) {
  const points = recent(trail, now);
  const [first, last] = [points[0], points.at(-1)];
  return first && last && last.time > first.time ? (last.y - first.y) / (last.time - first.time) : 0;
}

/**
 * The grip of a bottom sheet. It lets a finger pull down the dialog around it, starting anywhere on
 * the sheet that is not scrolled. Where CSS hides the grip, the dialog is no sheet and stays put.
 */
export function SheetHandle({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);

  useEffect(() => {
    const handle = ref.current;
    const sheet = handle?.closest('dialog');
    if (!handle || !sheet) return;

    let pull: { startY: number; y: number; trail: Point[] } | undefined;

    const release = () => {
      pull = undefined;
      delete sheet.dataset.pulled;
      sheet.style.removeProperty('--pulled');
    };

    const handleStart = ({ target, touches, timeStamp }: TouchEvent) => {
      if (pull) release();
      const element = target as Element;
      const isScrolled = (element.closest('[data-scroll]')?.scrollTop ?? 0) > 0;
      const isSheet = handle.checkVisibility();
      if (!isSheet || isScrolled || touches.length > 1 || element.closest('[popover]')) return;
      const y = touches[0].clientY;
      pull = { startY: y, y, trail: [{ y, time: timeStamp }] };
    };

    const handleMove = (event: TouchEvent) => {
      if (!pull) return;
      const y = event.touches[0].clientY;
      const isPulled = 'pulled' in sheet.dataset;
      const isScrolling = !isPulled && (y < pull.startY || !event.cancelable);
      if (isScrolling) {
        pull = undefined;
        return;
      }
      event.preventDefault();
      const time = event.timeStamp;
      pull = { startY: pull.startY, y, trail: [...recent(pull.trail, time), { y, time }] };
      sheet.dataset.pulled = '';
      sheet.style.setProperty('--pulled', String(Math.max(0, y - pull.startY) / sheet.offsetHeight));
    };

    const handleEnd = ({ timeStamp }: TouchEvent) => {
      if (!pull) return;
      const isFlick = speedAt(pull.trail, timeStamp) > FLICK_PX_PER_MS;
      const isFar = pull.y - pull.startY > sheet.offsetHeight * CLOSE_AT_SHARE;
      release();
      if (!isFlick && !isFar) return;
      sheet.dataset.swiped = '';
      close();
    };

    const handleClosed = () => {
      release();
      delete sheet.dataset.swiped;
    };

    sheet.addEventListener('touchstart', handleStart, { passive: true });
    sheet.addEventListener('touchmove', handleMove, { passive: false });
    sheet.addEventListener('touchend', handleEnd);
    sheet.addEventListener('touchcancel', release);
    sheet.addEventListener('close', handleClosed);
    return () => {
      sheet.removeEventListener('touchstart', handleStart);
      sheet.removeEventListener('touchmove', handleMove);
      sheet.removeEventListener('touchend', handleEnd);
      sheet.removeEventListener('touchcancel', release);
      sheet.removeEventListener('close', handleClosed);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/30 sm:hidden"
    />
  );
}
