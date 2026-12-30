import type { ReactNode } from 'react';

type BreathingProps = { isPaused?: boolean; children: ReactNode };

/** Animates a box around the icon, so the rhythm survives when the icon inside is swapped. */
export const Breathing = ({ isPaused = false, children }: BreathingProps) => (
  <div
    className="will-change-transform motion-safe:animate-breathe"
    style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
  >
    {children}
  </div>
);
