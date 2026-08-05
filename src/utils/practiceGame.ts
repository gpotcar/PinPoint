import {
  getPracticeCountriesByContinent,
  practiceContinentLabels,
  practiceCountries,
} from '../data/practiceCountries';
import { usStates } from '../data/usStates';
import type {
  PracticeAnswerResult,
  PracticeEntity,
  PracticeGameConfig,
  PracticeGameState,
} from '../types/practice';

export function shufflePracticeEntities(
  source: readonly PracticeEntity[],
  random: () => number = Math.random,
): PracticeEntity[] {
  const shuffled = [...source];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const candidateIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[candidateIndex]] = [shuffled[candidateIndex], shuffled[index]];
  }
  return shuffled;
}

export function getPracticeEntities(config: PracticeGameConfig): PracticeEntity[] {
  if (config.scope === 'world') return practiceCountries.filter((country) => country.playable);
  if (config.scope === 'us-states') return [...usStates];
  if (!config.continent) throw new Error('El modo por continente necesita una región.');
  return getPracticeCountriesByContinent(config.continent);
}

export function createPracticeGameState(
  config: PracticeGameConfig,
  random: () => number = Math.random,
): PracticeGameState {
  return {
    config,
    entities: shufflePracticeEntities(getPracticeEntities(config), random),
    currentIndex: 0,
    completedIds: [],
    errorCount: 0,
    startedAt: null,
    elapsedMilliseconds: 0,
    finished: false,
  };
}

export function startPracticeTimer(state: PracticeGameState, now: number): PracticeGameState {
  if (state.startedAt !== null || state.finished) return state;
  return { ...state, startedAt: now };
}

export function updatePracticeElapsed(state: PracticeGameState, now: number): PracticeGameState {
  if (state.startedAt === null || state.finished) return state;
  return { ...state, elapsedMilliseconds: Math.max(0, now - state.startedAt) };
}

export function answerPracticeQuestion(
  state: PracticeGameState,
  selectedEntityId: string | null,
  now: number,
): PracticeAnswerResult {
  if (state.finished || !state.entities[state.currentIndex]) {
    return { state, outcome: 'ignored' };
  }
  if (selectedEntityId === null) return { state, outcome: 'empty' };

  const currentEntity = state.entities[state.currentIndex];
  if (selectedEntityId !== currentEntity.id) {
    return {
      outcome: 'incorrect',
      state: { ...state, errorCount: state.errorCount + 1 },
    };
  }

  const nextIndex = state.currentIndex + 1;
  const finished = nextIndex >= state.entities.length;
  const finalElapsed = state.startedAt === null
    ? state.elapsedMilliseconds
    : Math.max(0, now - state.startedAt);

  return {
    outcome: 'correct',
    state: {
      ...state,
      currentIndex: nextIndex,
      completedIds: [...state.completedIds, currentEntity.id],
      elapsedMilliseconds: finished ? finalElapsed : state.elapsedMilliseconds,
      finished,
    },
  };
}

export function getPracticeScopeKey(config: PracticeGameConfig): string {
  if (config.scope === 'continent') return `continent:${config.continent ?? 'unknown'}`;
  return config.scope;
}

export function getPracticeScopeLabel(config: PracticeGameConfig): string {
  if (config.scope === 'world') return 'Mundo completo';
  if (config.scope === 'us-states') return 'Estados de Estados Unidos';
  return config.continent ? practiceContinentLabels[config.continent] : 'Continente';
}

export function formatPracticeTimer(milliseconds: number, showTenths = false): string {
  const safeMilliseconds = Math.max(0, milliseconds);
  const totalSeconds = Math.floor(safeMilliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  if (!showTenths) return `${minutes}:${seconds}`;
  return `${minutes}:${seconds}.${Math.floor((safeMilliseconds % 1000) / 100)}`;
}

export function calculatePracticeAccuracy(entityCount: number, errors: number): number {
  const attempts = entityCount + Math.max(0, errors);
  return attempts === 0 ? 100 : (entityCount / attempts) * 100;
}
