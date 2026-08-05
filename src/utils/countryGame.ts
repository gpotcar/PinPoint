import type { Country, CountryGameMode, CountryQuestionState } from '../types';
import {
  getCountryGeometry,
  getCountryGeometryDistance,
  getGeometryAspectRatio,
  getGeometryVisualSize,
  hasCountryGeometry,
} from './countryGeometry';

export const countryGamePoints = {
  mapCorrect: 1000,
  silhouetteFirstTry: 1500,
  silhouetteWithHint: 750,
  incorrect: 0,
} as const;

export interface CountryGameQuestion {
  country: Country;
  options: Country[];
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

function addUnique(target: Country[], candidates: readonly Country[], maximum: number): void {
  for (const candidate of candidates) {
    if (target.length >= maximum) return;
    if (!target.some((country) => country.code === candidate.code)) target.push(candidate);
  }
}

function shapeSimilarityScore(correctCountry: Country, candidate: Country): number {
  let score = 0;
  if (
    correctCountry.similarShapeCodes.includes(candidate.code)
    || candidate.similarShapeCodes.includes(correctCountry.code)
  ) score += 100;
  if (correctCountry.subregion === candidate.subregion) score += 30;
  if (correctCountry.continent === candidate.continent) score += 10;

  try {
    const correctGeometry = getCountryGeometry(correctCountry);
    const candidateGeometry = getCountryGeometry(candidate);
    const sizeDifference = Math.abs(Math.log(
      getGeometryVisualSize(correctGeometry, correctCountry.code)
      / getGeometryVisualSize(candidateGeometry, candidate.code),
    ));
    const aspectDifference = Math.abs(Math.log(
      getGeometryAspectRatio(correctGeometry, correctCountry.code)
      / getGeometryAspectRatio(candidateGeometry, candidate.code),
    ));
    score += Math.max(0, 45 - sizeDifference * 18);
    score += Math.max(0, 30 - aspectDifference * 18);
  } catch {
    // Los metadatos manuales y la región siguen ofreciendo un respaldo razonable.
  }
  return score;
}

export function generateCountryOptions(
  correctCountry: Country,
  mode: CountryGameMode,
  countries: Country[],
  random: () => number = Math.random,
): Country[] {
  const candidates = countries.filter((candidate) => candidate.code !== correctCountry.code);
  if (candidates.length < 3) throw new Error('Se necesitan al menos cuatro países distintos.');

  const distractors: Country[] = [];
  if (mode === 'map') {
    const neighbors = candidates.filter((candidate) => correctCountry.neighbors.includes(candidate.code));
    addUnique(distractors, shuffle(neighbors, random), 3);

    const sameSubregion = candidates.filter((candidate) => candidate.subregion === correctCountry.subregion);
    addUnique(distractors, shuffle(sameSubregion, random), 3);

    const sameContinent = candidates
      .filter((candidate) => candidate.continent === correctCountry.continent)
      .sort((first, second) => getCountryGeometryDistance(correctCountry, first) - getCountryGeometryDistance(correctCountry, second));
    addUnique(distractors, sameContinent, 3);

    const nearestCountries = [...candidates]
      .sort((first, second) => getCountryGeometryDistance(correctCountry, first) - getCountryGeometryDistance(correctCountry, second));
    addUnique(distractors, nearestCountries, 3);
  } else {
    const manuallySimilar = candidates.filter((candidate) =>
      correctCountry.similarShapeCodes.includes(candidate.code)
      || candidate.similarShapeCodes.includes(correctCountry.code),
    );
    addUnique(distractors, shuffle(manuallySimilar, random), 3);

    const rankedByShape = [...candidates]
      .filter((candidate) => !distractors.some((selected) => selected.code === candidate.code))
      .sort((first, second) => shapeSimilarityScore(correctCountry, second) - shapeSimilarityScore(correctCountry, first));
    addUnique(distractors, shuffle(rankedByShape.slice(0, 8), random), 3);
    addUnique(distractors, rankedByShape, 3);
  }

  addUnique(distractors, shuffle(candidates, random), 3);
  return shuffle([correctCountry, ...distractors.slice(0, 3)], random);
}

export function createCountryGameQuestions(
  mode: CountryGameMode,
  count: number,
  countries: Country[],
  random: () => number = Math.random,
): CountryGameQuestion[] {
  const playableCountries = countries.filter(hasCountryGeometry);
  if (count < 1 || count > playableCountries.length) throw new Error('Cantidad de preguntas no válida.');

  return shuffle(playableCountries, random).slice(0, count).map((country) => ({
    country,
    options: generateCountryOptions(country, mode, countries, random),
  }));
}

export function createCountryQuestionState(
  correctCountry: Country,
  options: Country[],
): CountryQuestionState {
  return {
    correctCountry,
    options,
    selectedCountryCode: null,
    incorrectOptionCodes: [],
    hintVisible: false,
    attempts: 0,
    answered: false,
    pointsEarned: 0,
  };
}

export function answerCountryQuestion(
  state: CountryQuestionState,
  selectedCountryCode: string,
  mode: CountryGameMode,
): CountryQuestionState {
  const isAvailableOption = state.options.some((option) => option.code === selectedCountryCode);
  if (
    state.answered
    || !isAvailableOption
    || state.incorrectOptionCodes.includes(selectedCountryCode)
  ) return state;

  const attempts = state.attempts + 1;
  const isCorrect = selectedCountryCode === state.correctCountry.code;
  if (isCorrect) {
    return {
      ...state,
      selectedCountryCode,
      attempts,
      answered: true,
      pointsEarned: mode === 'map'
        ? countryGamePoints.mapCorrect
        : state.hintVisible
          ? countryGamePoints.silhouetteWithHint
          : countryGamePoints.silhouetteFirstTry,
    };
  }

  const incorrectOptionCodes = [...state.incorrectOptionCodes, selectedCountryCode];
  if (mode === 'silhouette' && attempts === 1) {
    return {
      ...state,
      selectedCountryCode,
      incorrectOptionCodes,
      hintVisible: true,
      attempts,
    };
  }

  return {
    ...state,
    selectedCountryCode,
    incorrectOptionCodes,
    hintVisible: mode === 'silhouette',
    attempts,
    answered: true,
    pointsEarned: countryGamePoints.incorrect,
  };
}
