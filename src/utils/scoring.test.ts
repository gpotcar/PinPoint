import { describe, expect, it } from 'vitest';
import { calculateScore, MAX_ROUND_SCORE } from './scoring';

describe('calculateScore', () => {
  it('awards the maximum for an exact guess', () => expect(calculateScore(0)).toBe(MAX_ROUND_SCORE));
  it('decreases progressively with distance', () => {
    expect(calculateScore(10)).toBeGreaterThan(calculateScore(100));
    expect(calculateScore(100)).toBeGreaterThan(calculateScore(1000));
  });
  it('awards half at 500 km', () => expect(calculateScore(500)).toBe(2500));
  it('never returns a negative value', () => expect(calculateScore(100_000)).toBeGreaterThanOrEqual(0));
});
