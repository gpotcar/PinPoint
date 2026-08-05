import { describe, expect, it } from 'vitest';
import { locations } from '../data/locations';
import { selectRandomLocations } from './locationSelection';

describe('selectRandomLocations', () => {
  it('returns the requested number without duplicate locations', () => {
    const selection = selectRandomLocations(locations, 5, () => 0.42);
    expect(selection).toHaveLength(5);
    expect(new Set(selection.map((location) => location.id)).size).toBe(5);
  });

  it('does not mutate the original array', () => {
    const ids = locations.map((location) => location.id);
    selectRandomLocations(locations, 5, () => 0.1);
    expect(locations.map((location) => location.id)).toEqual(ids);
  });

  it('fails clearly when too many are requested', () => {
    expect(() => selectRandomLocations(locations, locations.length + 1)).toThrow();
  });

  it('uses a curated Wikimedia image for every location', () => {
    expect(locations.every((location) => location.imageUrl.includes('wikimedia.org'))).toBe(true);
    expect(locations.every((location) => location.imageCreditUrl.includes('wikimedia.org'))).toBe(true);
  });
});
