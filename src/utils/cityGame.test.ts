import { describe, expect, it } from 'vitest';
import { locations } from '../data/locations';
import { CITY_CORRECT_SCORE, scoreCityGuess } from './cityGame';

describe('scoreCityGuess', () => {
  it('awards 5,000 points for the correct city', () => {
    expect(scoreCityGuess(locations[0], locations[0])).toBe(CITY_CORRECT_SCORE);
  });

  it('awards no points for a different city', () => {
    expect(scoreCityGuess(locations[0], locations[1])).toBe(0);
  });
});
