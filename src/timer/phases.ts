export type Phase = 'HEATING' | 'BLAZE';

type RoundLengths = { heatingMs: number; blazeMs: number };

/** A session repeats one round: the material heats up, then it is time to inhale. */
export function phaseAt(elapsedMs: number, { heatingMs, blazeMs }: RoundLengths) {
  const roundMs = heatingMs + blazeMs;
  const intoRound = elapsedMs % roundMs;
  const isHeating = intoRound <= heatingMs;
  const phase: Phase = isHeating ? 'HEATING' : 'BLAZE';
  const leftMs = isHeating ? heatingMs - intoRound : roundMs - intoRound;

  return { phase, leftMs, fractionLeft: leftMs / (isHeating ? heatingMs : blazeMs) };
}

const twoDigits = (value: number) => String(value).padStart(2, '0');

export function formatDuration(seconds: number) {
  const whole = Math.floor(seconds);
  return `${twoDigits(Math.floor(whole / 60))}:${twoDigits(whole % 60)}`;
}
