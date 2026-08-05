import { describe, expect, it } from 'vitest';
import { calculateStreetViewScore } from './scoring';

describe('calculateStreetViewScore', () => {
  it('awards the full 5,000 points at zero distance', () => {
    expect(calculateStreetViewScore(0)).toBe(5000);
  });

  it('uses the documented exponential decay', () => {
    expect(calculateStreetViewScore(1000)).toBe(1839);
  });

  it('never produces invalid or negative points', () => {
    expect(calculateStreetViewScore(Number.POSITIVE_INFINITY)).toBe(0);
    expect(calculateStreetViewScore(-20)).toBe(5000);
  });
});
