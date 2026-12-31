export type Phase = 'HEATING' | 'BLAZE';

type RoundLengths = { heatingMs: number; blazeMs: number };

/** A session repeats one round: the material heats up, then it is time to inhale. */
export function phaseAt(elapsedMs: number, { heatingMs, blazeMs }: RoundLengths) {
  const roundMs = heatingMs + blazeMs;
  const intoRound = elapsedMs % roundMs;
  const isHeating = intoRound <= heatingMs;
  const phase: Phase = isHeating ? 'HEATING' : 'BLAZE';
  const leftMs = isHeating ? heatingMs - intoRound : roundMs - intoRound;

  return { phase, leftMs, phaseMs: isHeating ? heatingMs : blazeMs };
}

export function formatDuration(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
