import { describe, expect, it } from 'vitest';
import { calculateDistance } from './distance';

describe('calculateDistance', () => {
  it('returns zero for identical coordinates', () => {
    expect(calculateDistance({ latitude: 40, longitude: -3 }, { latitude: 40, longitude: -3 })).toBe(0);
  });

  it('calculates the Madrid to Barcelona distance', () => {
    const distance = calculateDistance(
      { latitude: 40.4168, longitude: -3.7038 },
      { latitude: 41.3874, longitude: 2.1686 },
    );
    expect(distance).toBeGreaterThan(500);
    expect(distance).toBeLessThan(510);
  });
});
