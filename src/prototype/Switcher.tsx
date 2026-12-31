import { VARIANTS, show, useVariant } from './variants.ts';

const ARROW = 'grid size-11 cursor-pointer touch-manipulation place-items-center text-xl';

export function Switcher() {
  const variant = useVariant();
  return (
    <div className="fixed bottom-22 left-1/2 z-10 flex -translate-x-1/2 items-center rounded-full bg-white text-black shadow-xl">
      <button type="button" aria-label="Previous version" className={ARROW} onClick={() => show(variant - 1)}>
        ‹
      </button>
      <span className="w-32 text-center text-sm font-semibold">
        {variant} · {VARIANTS[variant]}
      </span>
      <button type="button" aria-label="Next version" className={ARROW} onClick={() => show(variant + 1)}>
        ›
      </button>
    </div>
  );
}
