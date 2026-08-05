import { describe, expect, it } from 'vitest';
import { countries } from '../data/countries';
import { flagCountries, mediumFlagCountries, rareFlagCountries } from '../data/flagCountries';
import type { FlagDifficulty } from '../types';
import {
  calculateFlagScore,
  calculateFlagSimilarity,
  countryCodeToEmoji,
  createFlagQuestions,
  generateFlagOptions,
} from './flagQuestions';

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function findCountry(code: string) {
  const found = flagCountries.find((country) => country.code === code);
  if (!found) throw new Error(`No existe el país ${code} en los datos de prueba.`);
  return found;
}

describe('selección de dificultad', () => {
  it('utiliza únicamente países fáciles en el modo fácil', () => {
    const questions = createFlagQuestions(flagCountries, 10, 'easy', seededRandom(1));

    expect(questions).toHaveLength(10);
    questions.forEach((question) => {
      expect(question.country.recognitionLevel).toBe('easy');
      expect(question.options.every((option) => option.recognitionLevel === 'easy')).toBe(true);
    });
  });

  it('prioriza países difíciles como respuestas en el modo difícil', () => {
    const questions = createFlagQuestions(flagCountries, 10, 'hard', seededRandom(2));
    const hardQuestions = questions.filter((question) => question.country.recognitionLevel === 'hard');

    expect(hardQuestions.length).toBeGreaterThanOrEqual(8);
  });

  it('reserva la mayoría de preguntas difíciles para banderas raras', () => {
    const questions = createFlagQuestions(flagCountries, 10, 'hard', seededRandom(22));
    expect(questions.filter((question) => question.country.isRareFlag)).toHaveLength(7);
  });

  it('mantiene las ampliaciones dentro de sus dificultades', () => {
    expect(mediumFlagCountries).toHaveLength(15);
    expect(mediumFlagCountries.every((country) => country.recognitionLevel === 'medium')).toBe(true);
    expect(rareFlagCountries).toHaveLength(55);
    expect(rareFlagCountries.every((country) => country.recognitionLevel === 'hard')).toBe(true);
    expect(new Set(flagCountries.map((country) => country.code)).size).toBe(flagCountries.length);
    expect(flagCountries.length).toBe(countries.length + mediumFlagCountries.length + rareFlagCountries.length);
  });

  it('prioriza países de nivel medio en su propia categoría', () => {
    const questions = createFlagQuestions(flagCountries, 10, 'medium', seededRandom(23));
    expect(questions.filter((question) => question.country.recognitionLevel === 'medium')).toHaveLength(7);
    expect(questions.every((question) => question.country.recognitionLevel !== 'hard')).toBe(true);
  });
});

describe('generateFlagOptions', () => {
  it('no usa países de similarFlagCodes en fácil', () => {
    const correctCountry = findCountry('ES');
    const options = generateFlagOptions(correctCountry, 'easy', flagCountries, seededRandom(3));
    const distractorCodes = options
      .filter((option) => option.code !== correctCountry.code)
      .map((option) => option.code);

    expect(distractorCodes.some((code) => correctCountry.similarFlagCodes.includes(code))).toBe(false);
  });

  it('incluye como máximo un distractor explícitamente similar en medio', () => {
    const correctCountry = findCountry('RO');
    const options = generateFlagOptions(correctCountry, 'medium', flagCountries, seededRandom(4));
    const distractors = options.filter((option) => option.code !== correctCountry.code);
    const explicitlySimilar = distractors.filter((option) =>
      calculateFlagSimilarity(correctCountry, option) >= 100,
    );

    expect(explicitlySimilar.length).toBeLessThanOrEqual(1);
    expect(distractors.some((option) => calculateFlagSimilarity(correctCountry, option) > 0)).toBe(true);
  });

  it('prioriza banderas similares en difícil', () => {
    const correctCountry = findCountry('RO');
    const options = generateFlagOptions(correctCountry, 'hard', flagCountries, seededRandom(5));
    const distractors = options.filter((option) => option.code !== correctCountry.code);

    expect(distractors.every((option) => correctCountry.similarFlagCodes.includes(option.code))).toBe(true);
    expect(distractors.every((option) => calculateFlagSimilarity(correctCountry, option) >= 100)).toBe(true);
  });

  it.each<FlagDifficulty>(['easy', 'medium', 'hard'])(
    'siempre crea cuatro opciones únicas con una sola respuesta correcta en %s',
    (difficulty) => {
      const correctCountry = findCountry(difficulty === 'easy' ? 'JP' : 'RO');
      const options = generateFlagOptions(correctCountry, difficulty, flagCountries, seededRandom(6));

      expect(options).toHaveLength(4);
      expect(new Set(options.map((option) => option.code)).size).toBe(4);
      expect(options.filter((option) => option.code === correctCountry.code)).toHaveLength(1);
    },
  );

  it('varía la posición de la respuesta correcta', () => {
    const correctCountry = findCountry('JP');
    const positions = new Set(
      Array.from({ length: 20 }, (_, index) =>
        generateFlagOptions(correctCountry, 'easy', flagCountries, seededRandom(index + 10))
          .findIndex((option) => option.code === correctCountry.code),
      ),
    );

    expect(positions.size).toBeGreaterThan(1);
  });
});

describe('puntuación del quiz', () => {
  it('aplica el multiplicador de cada dificultad', () => {
    expect(calculateFlagScore(2, 'easy')).toBe(2000);
    expect(calculateFlagScore(2, 'medium')).toBe(3000);
    expect(calculateFlagScore(2, 'hard')).toBe(4000);
  });
});

describe('countryCodeToEmoji', () => {
  it('convierte un código ISO en el emoji de su bandera', () => {
    expect(countryCodeToEmoji('ES')).toBe('🇪🇸');
  });
});
