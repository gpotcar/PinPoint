import type { Location } from '../types';

export const CITY_CORRECT_SCORE = 5000;

export function scoreCityGuess(selectedCity: Location, correctCity: Location): number {
  return selectedCity.id === correctCity.id ? CITY_CORRECT_SCORE : 0;
}
