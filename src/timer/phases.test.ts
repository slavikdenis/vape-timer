import { describe, expect, it } from 'vitest';
import { formatDuration, phaseAt } from './phases.ts';

const seconds = (elapsed: number, heating: number, blaze: number) =>
  [elapsed * 1000, { heatingMs: heating * 1000, blazeMs: blaze * 1000 }] as const;

describe('phaseAt', () => {
  it.each([
    { elapsed: 0, heating: 30, blaze: 15, phase: 'HEATING', left: 30 },
    { elapsed: 10, heating: 30, blaze: 15, phase: 'HEATING', left: 20 },
    { elapsed: 30, heating: 30, blaze: 15, phase: 'HEATING', left: 0 },
    { elapsed: 31, heating: 30, blaze: 15, phase: 'BLAZE', left: 14 },
    { elapsed: 44, heating: 30, blaze: 15, phase: 'BLAZE', left: 1 },
    { elapsed: 45, heating: 30, blaze: 15, phase: 'HEATING', left: 30 },
    { elapsed: 50, heating: 9, blaze: 11, phase: 'BLAZE', left: 10 },
    { elapsed: 10, heating: 8, blaze: 22, phase: 'BLAZE', left: 20 },
  ])(
    '$elapsed s into $heating/$blaze is $phase with $left s left',
    ({ elapsed, heating, blaze, phase, left }) => {
      expect(phaseAt(...seconds(elapsed, heating, blaze))).toMatchObject({ phase, leftMs: left * 1000 });
    },
  );

  it('reports how much of the current phase is left as a fraction', () => {
    expect(phaseAt(...seconds(0, 30, 15)).fractionLeft).toBe(1);
    expect(phaseAt(...seconds(15, 30, 15)).fractionLeft).toBe(0.5);
    expect(phaseAt(...seconds(42, 30, 15)).fractionLeft).toBeCloseTo(0.2);
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '00:00'],
    [9.99, '00:09'],
    [60, '01:00'],
    [75, '01:15'],
    [3600, '60:00'],
  ])('%d s is %s', (value, expected) => {
    expect(formatDuration(value)).toBe(expected);
  });
});
