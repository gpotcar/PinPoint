import { describe, expect, it } from 'vitest';
import { practiceCountries } from '../data/practiceCountries';
import { usStates } from '../data/usStates';
import {
  createPracticeUsMap,
  createPracticeWorldMap,
  getPracticeWorldFeatureByIso3,
  hasPracticeCountryGeometry,
  hasPracticeUsStateGeometry,
  practiceUsStateFeatures,
} from './practiceGeometry';

describe('geometrías del modo de práctica', () => {
  it('relaciona todos los países jugables con una geometría ISO válida', () => {
    const missing = practiceCountries
      .filter((country) => !hasPracticeCountryGeometry(country))
      .map((country) => `${country.name} (${country.geometryId})`);
    expect(missing).toEqual([]);
  });

  it('relaciona exactamente los 50 estados con su FIPS', () => {
    const missing = usStates
      .filter((state) => !hasPracticeUsStateGeometry(state))
      .map((state) => `${state.name} (${state.fips})`);
    expect(missing).toEqual([]);
    expect(practiceUsStateFeatures).toHaveLength(50);
    expect(new Set(practiceUsStateFeatures.map((feature) => feature.id)).size).toBe(50);
  });

  it('proyecta todos los países del mundo sin duplicados', () => {
    const map = createPracticeWorldMap(practiceCountries);
    expect(map.paths).toHaveLength(194);
    expect(new Set(map.paths.map((path) => path.entityId)).size).toBe(194);
    expect(map.paths.every((path) => path.path.length > 5 && !path.path.includes('NaN'))).toBe(true);
  });

  it('conserva completos los MultiPolygon de países insulares', () => {
    const indonesia = getPracticeWorldFeatureByIso3('IDN');
    expect(indonesia?.geometry.type).toBe('MultiPolygon');
    if (!indonesia || indonesia.geometry.type !== 'MultiPolygon') throw new Error('Falta Indonesia.');
    const projected = createPracticeWorldMap(practiceCountries);
    const indonesiaPath = projected.paths.find((path) => path.geometryId === 'IDN');
    expect(indonesiaPath).toBeDefined();
    expect((indonesiaPath?.path.match(/M/g) ?? []).length).toBeGreaterThanOrEqual(
      indonesia.geometry.coordinates.length,
    );
  });

  it('crea una zona de interacción ampliada para microestados sin deformarlos', () => {
    const europe = practiceCountries.filter((country) => country.continent === 'Europe');
    const map = createPracticeWorldMap(europe);
    const vatican = map.paths.find((path) => path.entityId === 'VA');
    expect(vatican?.hitRadius).toBeGreaterThan(0);
    expect(vatican?.path).not.toBe('');
  });

  it('renderiza Alaska y Hawái en la proyección Albers estadounidense', () => {
    const map = createPracticeUsMap();
    const alaska = map.paths.find((path) => path.entityId === 'AK');
    const hawaii = map.paths.find((path) => path.entityId === 'HI');
    expect(map.paths).toHaveLength(50);
    expect(alaska?.path.length).toBeGreaterThan(20);
    expect(hawaii?.path.length).toBeGreaterThan(20);
    expect(alaska?.center).not.toEqual(hawaii?.center);
  });

  it('dibuja el contexto antes que los paises seleccionables', () => {
    const europe = practiceCountries.filter((country) => country.continent === 'Europe');
    const map = createPracticeWorldMap(europe);
    const firstTargetIndex = map.paths.findIndex((path) => path.isTarget);
    const lastContextIndex = map.paths.reduce(
      (lastIndex, path, index) => (path.isTarget ? lastIndex : index),
      -1,
    );
    expect(firstTargetIndex).toBeGreaterThan(lastContextIndex);
  });
});
