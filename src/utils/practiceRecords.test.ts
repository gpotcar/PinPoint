import { describe, expect, it } from 'vitest';
import type { PracticeRecord } from '../types/practice';
import {
  isBetterPracticeRecord,
  PRACTICE_RECORDS_KEY,
  readPracticeRecords,
  savePracticeRecord,
} from './practiceRecords';

class MemoryStorage {
  private values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

function record(
  scopeKey: string,
  errors: number,
  elapsedMilliseconds: number,
): PracticeRecord {
  return {
    scopeKey,
    entityCount: 44,
    errors,
    elapsedMilliseconds,
    completedAt: '2026-08-05T12:00:00.000Z',
  };
}

describe('récords del modo de práctica', () => {
  it('guarda los resultados por separado para cada región', () => {
    const storage = new MemoryStorage();
    savePracticeRecord(record('continent:Europe', 4, 60_000), storage);
    savePracticeRecord(record('continent:Asia', 7, 80_000), storage);
    const records = readPracticeRecords(storage);
    expect(records['continent:Europe'].errors).toBe(4);
    expect(records['continent:Asia'].errors).toBe(7);
    expect(Object.keys(records)).toHaveLength(2);
  });

  it('prioriza menos errores aunque el tiempo sea mayor', () => {
    expect(isBetterPracticeRecord(
      record('world', 2, 200_000),
      record('world', 3, 100_000),
    )).toBe(true);
  });

  it('con los mismos errores gana el menor tiempo', () => {
    expect(isBetterPracticeRecord(
      record('world', 2, 99_000),
      record('world', 2, 100_000),
    )).toBe(true);
  });

  it('no sustituye la mejor marca por un resultado peor', () => {
    const storage = new MemoryStorage();
    const best = record('us-states', 1, 70_000);
    savePracticeRecord(best, storage);
    const result = savePracticeRecord(record('us-states', 2, 50_000), storage);
    expect(result.isNewRecord).toBe(false);
    expect(result.bestRecord).toEqual(best);
    expect(readPracticeRecords(storage)['us-states']).toEqual(best);
  });

  it('un JSON dañado no rompe la lectura', () => {
    const storage = new MemoryStorage();
    storage.setItem(PRACTICE_RECORDS_KEY, '{esto no es JSON');
    expect(readPracticeRecords(storage)).toEqual({});
  });

  it('ignora una versión incompatible', () => {
    const storage = new MemoryStorage();
    storage.setItem(PRACTICE_RECORDS_KEY, JSON.stringify({ version: 0, records: { world: record('world', 1, 1) } }));
    expect(readPracticeRecords(storage)).toEqual({});
  });

  it('continúa funcionando cuando localStorage no está disponible', () => {
    const candidate = record('world', 0, 50_000);
    expect(readPracticeRecords(null)).toEqual({});
    expect(savePracticeRecord(candidate, null).bestRecord).toEqual(candidate);
  });
});
