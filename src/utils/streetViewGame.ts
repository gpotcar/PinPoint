import type { Coordinates } from '../types';
import type { StreetViewLocation, StreetViewRound, StreetViewRoundResult } from '../types/streetView';
import { calculateDistance } from './distance';
import { calculateStreetViewScore } from './scoring';

export function selectStreetViewLocations(
  source: readonly StreetViewLocation[],
  random: () => number = Math.random,
): StreetViewLocation[] {
  const shuffled = [...source];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

export function canConfirmStreetViewGuess(guess: Coordinates | null): guess is Coordinates {
  return guess !== null;
}

export function createStreetViewRoundResult(
  round: StreetViewRound,
  guess: Coordinates,
): StreetViewRoundResult {
  const distanceKm = calculateDistance(guess, {
    latitude: round.correctLatitude,
    longitude: round.correctLongitude,
  });
  return {
    round,
    guess,
    distanceKm,
    points: calculateStreetViewScore(distanceKm),
  };
}
