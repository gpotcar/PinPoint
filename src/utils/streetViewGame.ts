import type { Coordinates } from '../types';
import type { StreetViewLocation, StreetViewRound, StreetViewRoundResult } from '../types/streetView';
import { calculateDistance } from './distance';
import { calculateStreetViewScore } from './scoring';

export function selectStreetViewLocations(
  source: readonly StreetViewLocation[],
  random: () => number = Math.random,
): StreetViewLocation[] {
  return selectBalancedStreetViewLocations(source, source.length, random);
}

function shuffleStreetViewLocations(
  source: readonly StreetViewLocation[],
  random: () => number,
): StreetViewLocation[] {
  const shuffled = [...source];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

export function selectBalancedStreetViewLocations(
  source: readonly StreetViewLocation[],
  roundCount: number,
  random: () => number = Math.random,
): StreetViewLocation[] {
  const uniqueEnabledLocations = [...new Map(
    source.filter((location) => location.enabled).map((location) => [location.id, location]),
  ).values()];
  const remaining = shuffleStreetViewLocations(uniqueEnabledLocations, random);
  const selected: StreetViewLocation[] = [];
  const cityCounts = new Map<string, number>();
  const countryCounts = new Map<string, number>();
  const continentCounts = new Map<string, number>();
  const targetCount = Math.min(Math.max(0, roundCount), remaining.length);

  while (selected.length < targetCount) {
    let bestIndex = 0;
    let bestScore = Number.NEGATIVE_INFINITY;
    remaining.forEach((candidate, index) => {
      const cityCount = cityCounts.get(candidate.city) ?? 0;
      const countryCount = countryCounts.get(candidate.country) ?? 0;
      const continentCount = continentCounts.get(candidate.continent) ?? 0;
      const score = (cityCount === 0 ? 1_000 : -cityCount * 200)
        + (countryCount === 0 ? 300 : -countryCount * 60)
        + (continentCount === 0 ? 160 : continentCount < 2 ? 40 : -continentCount * 20);
      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });

    const [chosen] = remaining.splice(bestIndex, 1);
    selected.push(chosen);
    cityCounts.set(chosen.city, (cityCounts.get(chosen.city) ?? 0) + 1);
    countryCounts.set(chosen.country, (countryCounts.get(chosen.country) ?? 0) + 1);
    continentCounts.set(chosen.continent, (continentCounts.get(chosen.continent) ?? 0) + 1);
  }

  return selected;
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
