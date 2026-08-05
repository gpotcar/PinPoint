import { describe, expect, it } from 'vitest';
import {
  getPracticeCountriesByContinent,
  practiceContinents,
  practiceCountries,
} from '../data/practiceCountries';
import { usStates } from '../data/usStates';
import type { PracticeGameState } from '../types/practice';
import {
  answerPracticeQuestion,
  createPracticeGameState,
  getPracticeEntities,
  shufflePracticeEntities,
  startPracticeTimer,
  updatePracticeElapsed,
} from './practiceGame';

describe('catálogo de Repaso de mapas', () => {
  it('incluye todos los países jugables del mundo sin duplicados', () => {
    const entities = getPracticeEntities({ scope: 'world' });
    expect(entities).toHaveLength(194);
    expect(new Set(entities.map((entity) => entity.id)).size).toBe(entities.length);
    expect(new Set(entities.map((entity) => entity.geometryId)).size).toBe(entities.length);
  });

  it.each(practiceContinents)('limita %s al continente correcto', (continent) => {
    const entities = getPracticeEntities({ scope: 'continent', continent });
    expect(entities.length).toBeGreaterThan(0);
    expect(entities.every((entity) => entity.continent === continent)).toBe(true);
    expect(entities).toEqual(getPracticeCountriesByContinent(continent));
  });

  it('agrupa América Central y el Caribe en América del Norte', () => {
    const northAmerica = getPracticeEntities({ scope: 'continent', continent: 'North America' });
    const codes = new Set(northAmerica.map((entity) => entity.id));
    expect(northAmerica).toHaveLength(23);
    expect(['CA', 'GT', 'JM', 'PA'].every((code) => codes.has(code))).toBe(true);
  });

  it('contiene exactamente los 50 estados, incluidos Alaska y Hawái y sin D. C.', () => {
    const entities = getPracticeEntities({ scope: 'us-states' });
    const ids = new Set(entities.map((entity) => entity.id));
    expect(entities).toHaveLength(50);
    expect(ids.has('AK')).toBe(true);
    expect(ids.has('HI')).toBe(true);
    expect(ids.has('DC')).toBe(false);
    expect(entities.some((entity) => entity.geometryId === '11')).toBe(false);
  });

  it('mantiene identificadores únicos en ambos datasets', () => {
    expect(new Set(practiceCountries.map((country) => country.id)).size).toBe(194);
    expect(new Set(usStates.map((state) => state.id)).size).toBe(50);
    expect(new Set(usStates.map((state) => state.fips)).size).toBe(50);
  });
});

describe('cola y respuestas de práctica', () => {
  it('crea una cola con todas las entidades exactamente una vez', () => {
    const state = createPracticeGameState({ scope: 'continent', continent: 'Europe' }, () => 0.42);
    expect(state.entities).toHaveLength(44);
    expect(new Set(state.entities.map((entity) => entity.id)).size).toBe(44);
  });

  it('baraja una copia sin modificar la fuente', () => {
    const source = getPracticeEntities({ scope: 'continent', continent: 'South America' });
    const originalOrder = source.map((entity) => entity.id);
    const shuffled = shufflePracticeEntities(source, () => 0);
    expect(shuffled.map((entity) => entity.id)).not.toEqual(originalOrder);
    expect(source.map((entity) => entity.id)).toEqual(originalOrder);
  });

  it('un acierto avanza y no añade errores', () => {
    const state = startPracticeTimer(createPracticeGameState({ scope: 'us-states' }, () => 0), 1_000);
    const answer = answerPracticeQuestion(state, state.entities[0].id, 1_500);
    expect(answer.outcome).toBe('correct');
    expect(answer.state.currentIndex).toBe(1);
    expect(answer.state.errorCount).toBe(0);
    expect(answer.state.completedIds).toEqual([state.entities[0].id]);
  });

  it('una respuesta incorrecta incrementa una sola vez los errores', () => {
    const state = createPracticeGameState({ scope: 'continent', continent: 'Europe' }, () => 0);
    const wrongId = state.entities[1].id;
    const answer = answerPracticeQuestion(state, wrongId, 500);
    expect(answer.outcome).toBe('incorrect');
    expect(answer.state.errorCount).toBe(1);
    expect(answer.state.currentIndex).toBe(0);
  });

  it('pulsar el mar no incrementa errores', () => {
    const state = createPracticeGameState({ scope: 'world' }, () => 0);
    const answer = answerPracticeQuestion(state, null, 500);
    expect(answer.outcome).toBe('empty');
    expect(answer.state).toBe(state);
    expect(answer.state.errorCount).toBe(0);
  });

  it('un fallo mantiene el mismo objetivo', () => {
    const state = createPracticeGameState({ scope: 'continent', continent: 'Africa' }, () => 0);
    const target = state.entities[state.currentIndex];
    const answer = answerPracticeQuestion(state, state.entities[1].id, 500);
    expect(answer.state.entities[answer.state.currentIndex]).toBe(target);
  });

  it('el último acierto termina la partida y fija el tiempo real', () => {
    const initial = startPracticeTimer(createPracticeGameState({ scope: 'us-states' }, () => 0), 1_000);
    const lastIndex = initial.entities.length - 1;
    const almostFinished: PracticeGameState = {
      ...initial,
      currentIndex: lastIndex,
      completedIds: initial.entities.slice(0, lastIndex).map((entity) => entity.id),
    };
    const answer = answerPracticeQuestion(almostFinished, almostFinished.entities[lastIndex].id, 4_250);
    expect(answer.state.finished).toBe(true);
    expect(answer.state.currentIndex).toBe(50);
    expect(answer.state.elapsedMilliseconds).toBe(3_250);
  });

  it('el temporizador no cambia después de finalizar', () => {
    const finished: PracticeGameState = {
      ...createPracticeGameState({ scope: 'world' }, () => 0),
      startedAt: 1_000,
      elapsedMilliseconds: 2_000,
      finished: true,
    };
    expect(updatePracticeElapsed(finished, 8_000)).toBe(finished);
  });

  it('reiniciar produce una partida limpia', () => {
    const first = createPracticeGameState({ scope: 'continent', continent: 'Asia' }, () => 0);
    const failed = answerPracticeQuestion(first, first.entities[1].id, 500).state;
    const restarted = createPracticeGameState(first.config, () => 0.5);
    expect(failed.errorCount).toBe(1);
    expect(restarted.errorCount).toBe(0);
    expect(restarted.currentIndex).toBe(0);
    expect(restarted.completedIds).toEqual([]);
    expect(restarted.startedAt).toBeNull();
    expect(restarted.finished).toBe(false);
  });
});
