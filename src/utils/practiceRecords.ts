import type { PracticeRecord } from '../types/practice';

export const PRACTICE_RECORDS_KEY = 'pinpoint.practice.records.v1';

interface PracticeRecordStore {
  version: 1;
  records: Record<string, PracticeRecord>;
}

export interface PracticeRecordSaveResult {
  previousRecord: PracticeRecord | null;
  bestRecord: PracticeRecord;
  isNewRecord: boolean;
}

type PracticeStorage = Pick<Storage, 'getItem' | 'setItem'>;

function getBrowserStorage(): PracticeStorage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isPracticeRecord(value: unknown): value is PracticeRecord {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<PracticeRecord>;
  return typeof record.scopeKey === 'string'
    && Number.isInteger(record.entityCount)
    && Number.isInteger(record.errors)
    && typeof record.elapsedMilliseconds === 'number'
    && Number.isFinite(record.elapsedMilliseconds)
    && typeof record.completedAt === 'string';
}

export function readPracticeRecords(
  storage: PracticeStorage | null = getBrowserStorage(),
): Record<string, PracticeRecord> {
  if (!storage) return {};
  try {
    const rawValue = storage.getItem(PRACTICE_RECORDS_KEY);
    if (!rawValue) return {};
    const parsed = JSON.parse(rawValue) as Partial<PracticeRecordStore>;
    if (parsed.version !== 1 || !parsed.records || typeof parsed.records !== 'object') return {};
    return Object.fromEntries(
      Object.entries(parsed.records).filter((entry): entry is [string, PracticeRecord] => (
        isPracticeRecord(entry[1]) && entry[0] === entry[1].scopeKey
      )),
    );
  } catch {
    return {};
  }
}

export function isBetterPracticeRecord(
  candidate: PracticeRecord,
  previous: PracticeRecord,
): boolean {
  if (candidate.errors !== previous.errors) return candidate.errors < previous.errors;
  return candidate.elapsedMilliseconds < previous.elapsedMilliseconds;
}

export function savePracticeRecord(
  record: PracticeRecord,
  storage: PracticeStorage | null = getBrowserStorage(),
): PracticeRecordSaveResult {
  const records = readPracticeRecords(storage);
  const previousRecord = records[record.scopeKey] ?? null;
  const isNewRecord = previousRecord === null || isBetterPracticeRecord(record, previousRecord);
  const bestRecord = isNewRecord ? record : previousRecord;

  if (storage && isNewRecord) {
    try {
      const nextStore: PracticeRecordStore = {
        version: 1,
        records: { ...records, [record.scopeKey]: record },
      };
      storage.setItem(PRACTICE_RECORDS_KEY, JSON.stringify(nextStore));
    } catch {
      // El juego continúa aunque el navegador bloquee o agote localStorage.
    }
  }

  return { previousRecord, bestRecord, isNewRecord };
}
