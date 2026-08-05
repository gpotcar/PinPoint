import { describe, expect, it } from 'vitest';
import { calculateDistance } from './distance';

describe('calculateDistance', () => {
  it('returns zero for the same coordinate', () => {
    const madrid = { latitude: 40.4168, longitude: -3.7038 };
    expect(calculateDistance(madrid, madrid)).toBe(0);
  });

  it('calculates a known Haversine distance between Madrid and Barcelona', () => {
    const distance = calculateDistance(
      { latitude: 40.4168, longitude: -3.7038 },
      { latitude: 41.3874, longitude: 2.1686 },
    );
    expect(distance).toBeCloseTo(505.1, 0);
  });
});
