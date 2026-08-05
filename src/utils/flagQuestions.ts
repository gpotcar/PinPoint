import type { Country, FlagDifficulty, FlagQuestion } from '../types';

export const difficultyMultiplier: Record<FlagDifficulty, number> = {
  easy: 1,
  medium: 1.5,
  hard: 2,
};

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

function sharedFeatureCount(first: Country, second: Country): number {
  return first.flagFeatures.filter((feature) => second.flagFeatures.includes(feature)).length;
}

function areExplicitlySimilar(first: Country, second: Country): boolean {
  return first.similarFlagCodes.includes(second.code) || second.similarFlagCodes.includes(first.code);
}

export function calculateFlagSimilarity(correctCountry: Country, candidate: Country): number {
  let score = 0;

  if (areExplicitlySimilar(correctCountry, candidate)) score += 100;
  if (correctCountry.subregion === candidate.subregion) score += 30;
  if (correctCountry.continent === candidate.continent) score += 10;

  score += sharedFeatureCount(correctCountry, candidate) * 15;
  return score;
}

function easyDistractors(
  correctCountry: Country,
  candidates: Country[],
  random: () => number,
): Country[] {
  const allowed = candidates.filter(
    (candidate) => !areExplicitlySimilar(correctCountry, candidate),
  );
  const ranked = [...allowed].sort(
    (first, second) => calculateFlagSimilarity(correctCountry, first) - calculateFlagSimilarity(correctCountry, second),
  );
  const lowSimilarityPool = ranked.slice(0, Math.max(12, Math.ceil(ranked.length / 3)));
  const distractors: Country[] = [];

  // Primero repartimos las opciones entre continentes para que resulten claramente distintas.
  const usedContinents = new Set([correctCountry.continent]);
  for (const candidate of shuffle(lowSimilarityPool, random)) {
    if (usedContinents.has(candidate.continent)) continue;
    distractors.push(candidate);
    usedContinents.add(candidate.continent);
    if (distractors.length === 3) return distractors;
  }

  addUnique(distractors, shuffle(lowSimilarityPool, random), 3);
  addUnique(distractors, shuffle(ranked, random), 3);
  return distractors;
}

function mediumDistractors(
  correctCountry: Country,
  candidates: Country[],
  random: () => number,
): Country[] {
  const distractors: Country[] = [];
  const explicitlySimilar = candidates.filter((candidate) => areExplicitlySimilar(correctCountry, candidate));
  const related = candidates.filter((candidate) =>
    candidate.continent === correctCountry.continent
    || candidate.subregion === correctCountry.subregion
    || sharedFeatureCount(correctCountry, candidate) >= 2,
  );

  if (explicitlySimilar.length > 0) {
    addUnique(distractors, shuffle(explicitlySimilar, random), 1);
  } else {
    const strongestRelated = [...related]
      .sort((first, second) => calculateFlagSimilarity(correctCountry, second) - calculateFlagSimilarity(correctCountry, first))
      .slice(0, 8);
    addUnique(distractors, shuffle(strongestRelated, random), 1);
  }

  // Las otras dos opciones excluyen la lista explícita para que nunca haya más de una casi idéntica.
  const reasonableAlternatives = candidates.filter(
    (candidate) => !areExplicitlySimilar(correctCountry, candidate),
  );
  addUnique(distractors, shuffle(reasonableAlternatives, random), 3);
  addUnique(distractors, shuffle(candidates, random), 3);
  return distractors;
}

function hardDistractors(
  correctCountry: Country,
  candidates: Country[],
  random: () => number,
): Country[] {
  const distractors: Country[] = [];
  const directlySimilar = candidates.filter((candidate) =>
    correctCountry.similarFlagCodes.includes(candidate.code),
  );
  const reverseSimilar = candidates.filter((candidate) =>
    candidate.similarFlagCodes.includes(correctCountry.code),
  );

  addUnique(distractors, shuffle(directlySimilar, random), 3);
  addUnique(distractors, shuffle(reverseSimilar, random), 3);

  const ranked = [...candidates]
    .filter((candidate) => !distractors.some((selected) => selected.code === candidate.code))
    .sort((first, second) => calculateFlagSimilarity(correctCountry, second) - calculateFlagSimilarity(correctCountry, first));

  // Se baraja una cohorte de los candidatos mejor puntuados para mantener variedad entre partidas.
  const topSimilarityPool = ranked.slice(0, Math.min(10, ranked.length));
  addUnique(distractors, shuffle(topSimilarityPool, random), 3);
  addUnique(distractors, ranked, 3);
  return distractors;
}

export function generateFlagOptions(
  correctCountry: Country,
  difficulty: FlagDifficulty,
  countries: readonly Country[],
  random: () => number = Math.random,
): Country[] {
  const eligibleOptions = difficulty === 'easy'
    ? countries.filter((candidate) => candidate.recognitionLevel === 'easy')
    : countries;
  const candidates = eligibleOptions.filter((candidate) => candidate.code !== correctCountry.code);
  if (candidates.length < 3) throw new Error('Se necesitan al menos cuatro países distintos.');

  const distractors = difficulty === 'easy'
    ? easyDistractors(correctCountry, candidates, random)
    : difficulty === 'medium'
      ? mediumDistractors(correctCountry, candidates, random)
      : hardDistractors(correctCountry, candidates, random);

  if (distractors.length < 3) throw new Error('No se han podido generar tres opciones incorrectas.');
  return shuffle([correctCountry, ...distractors.slice(0, 3)], random);
}

export function getCountriesForDifficulty(
  source: readonly Country[],
  difficulty: FlagDifficulty,
): Country[] {
  if (difficulty === 'easy') {
    return source.filter((country) => country.recognitionLevel === 'easy');
  }
  if (difficulty === 'medium') {
    return source.filter((country) => country.recognitionLevel !== 'hard');
  }
  return [...source];
}

export function createFlagQuestions(
  source: readonly Country[],
  count: number,
  difficulty: FlagDifficulty,
  random: () => number = Math.random,
): FlagQuestion[] {
  if (source.length < 4) throw new Error('Se necesitan al menos cuatro países.');

  const eligible = getCountriesForDifficulty(source, difficulty);
  if (count < 1 || count > eligible.length) throw new Error('Cantidad de preguntas no válida.');

  let selected: Country[];
  if (difficulty === 'hard') {
    const rareHardCountries = shuffle(
      eligible.filter((country) => country.recognitionLevel === 'hard' && country.isRareFlag),
      random,
    );
    const standardHardCountries = shuffle(
      eligible.filter((country) => country.recognitionLevel === 'hard' && !country.isRareFlag),
      random,
    );
    const otherCountries = shuffle(
      eligible.filter((country) => country.recognitionLevel !== 'hard'),
      random,
    );
    const hardQuestionCount = Math.min(
      rareHardCountries.length + standardHardCountries.length,
      Math.ceil(count * 0.8),
    );
    const rareQuestionTarget = Math.min(rareHardCountries.length, Math.ceil(count * 0.7));
    const prioritizedHardCountries = [
      ...rareHardCountries.slice(0, rareQuestionTarget),
      ...standardHardCountries,
      ...rareHardCountries.slice(rareQuestionTarget),
    ];
    selected = shuffle([
      ...prioritizedHardCountries.slice(0, hardQuestionCount),
      ...otherCountries.slice(0, count - hardQuestionCount),
    ], random);
  } else if (difficulty === 'medium') {
    const mediumCountries = shuffle(
      eligible.filter((country) => country.recognitionLevel === 'medium'),
      random,
    );
    const easyCountries = shuffle(
      eligible.filter((country) => country.recognitionLevel === 'easy'),
      random,
    );
    const mediumQuestionCount = Math.min(mediumCountries.length, Math.ceil(count * 0.7));
    selected = shuffle([
      ...mediumCountries.slice(0, mediumQuestionCount),
      ...easyCountries.slice(0, count - mediumQuestionCount),
    ], random);
  } else {
    selected = shuffle(eligible, random).slice(0, count);
  }

  return selected.map((country) => ({
    country,
    options: generateFlagOptions(country, difficulty, source, random),
  }));
}

export function calculateFlagScore(
  correctAnswers: number,
  difficulty: FlagDifficulty,
  pointsPerAnswer = 1000,
): number {
  return Math.round(correctAnswers * pointsPerAnswer * difficultyMultiplier[difficulty]);
}

export function countryCodeToEmoji(code: string): string {
  return code
    .toUpperCase()
    .split('')
    .map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))
    .join('');
}
