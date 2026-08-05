import { describe, expect, it } from 'vitest';
import { countries } from '../data/countries';
import type { Country, CountryGameMode } from '../types';
import {
  answerCountryQuestion,
  countryGamePoints,
  createCountryGameQuestions,
  createCountryQuestionState,
  generateCountryOptions,
} from './countryGame';

function findCountry(code: string): Country {
  const country = countries.find((candidate) => candidate.code === code);
  if (!country) throw new Error(`No existe el país ${code}.`);
  return country;
}

describe('generateCountryOptions', () => {
  it.each<CountryGameMode>(['map', 'silhouette'])(
    'incluye una única respuesta correcta entre cuatro opciones únicas en %s',
    (mode) => {
      const correctCountry = findCountry('PT');
      const options = generateCountryOptions(correctCountry, mode, countries, () => 0.42);

      expect(options).toHaveLength(4);
      expect(new Set(options.map((option) => option.code)).size).toBe(4);
      expect(options.filter((option) => option.code === correctCountry.code)).toHaveLength(1);
    },
  );

  it('prioriza países vecinos en el modo mapa', () => {
    const portugal = findCountry('PT');
    const options = generateCountryOptions(portugal, 'map', countries, () => 0.42);

    expect(options.some((option) => option.code === 'ES')).toBe(true);
  });

  it('crea preguntas sin repetir países y únicamente con geometría', () => {
    const questions = createCountryGameQuestions('map', 10, countries, () => 0.37);

    expect(questions).toHaveLength(10);
    expect(new Set(questions.map((question) => question.country.code)).size).toBe(10);
  });
});

describe('estado de la pregunta de silueta', () => {
  const portugal = findCountry('PT');
  const options = [portugal, findCountry('ES'), findCountry('FR'), findCountry('IT')];

  it('muestra la capital, no revela la respuesta y desactiva solo el primer fallo', () => {
    const initialState = createCountryQuestionState(portugal, options);
    const afterFirstFailure = answerCountryQuestion(initialState, 'ES', 'silhouette');

    expect(afterFirstFailure.hintVisible).toBe(true);
    expect(afterFirstFailure.correctCountry.capital).toBe('Lisboa');
    expect(afterFirstFailure.answered).toBe(false);
    expect(afterFirstFailure.incorrectOptionCodes).toEqual(['ES']);
    expect(afterFirstFailure.selectedCountryCode).not.toBe(portugal.code);
  });

  it('termina la pregunta después del segundo fallo', () => {
    const initialState = createCountryQuestionState(portugal, options);
    const afterFirstFailure = answerCountryQuestion(initialState, 'ES', 'silhouette');
    const afterSecondFailure = answerCountryQuestion(afterFirstFailure, 'FR', 'silhouette');

    expect(afterSecondFailure.answered).toBe(true);
    expect(afterSecondFailure.attempts).toBe(2);
    expect(afterSecondFailure.pointsEarned).toBe(countryGamePoints.incorrect);
  });

  it('concede menos puntos al acertar después de la pista', () => {
    const initialState = createCountryQuestionState(portugal, options);
    const directAnswer = answerCountryQuestion(initialState, 'PT', 'silhouette');
    const afterFirstFailure = answerCountryQuestion(initialState, 'ES', 'silhouette');
    const answerWithHint = answerCountryQuestion(afterFirstFailure, 'PT', 'silhouette');

    expect(directAnswer.pointsEarned).toBe(countryGamePoints.silhouetteFirstTry);
    expect(answerWithHint.pointsEarned).toBe(countryGamePoints.silhouetteWithHint);
    expect(answerWithHint.pointsEarned).toBeLessThan(directAnswer.pointsEarned);
  });
});

describe('integridad de los datos geográficos', () => {
  it('solo utiliza vecinos presentes en el catálogo', () => {
    const countryCodes = new Set(countries.map((country) => country.code));
    const unknownNeighbors = countries.flatMap((country) =>
      country.neighbors.filter((neighborCode) => !countryCodes.has(neighborCode)),
    );

    expect(unknownNeighbors).toEqual([]);
  });
});
