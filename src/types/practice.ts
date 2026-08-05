export type PracticeScope = 'world' | 'continent' | 'us-states';

export type PracticeContinent =
  | 'Europe'
  | 'Asia'
  | 'Africa'
  | 'North America'
  | 'South America'
  | 'Oceania';

export interface PracticeEntity {
  id: string;
  name: string;
  geometryId: string;
  scope: 'country' | 'us-state';
  continent?: PracticeContinent;
}

export interface PracticeCountry extends PracticeEntity {
  iso2: string;
  iso3: string;
  scope: 'country';
  continent: PracticeContinent;
  playable: boolean;
}

export interface PracticeUsState extends PracticeEntity {
  postalCode: string;
  fips: string;
  scope: 'us-state';
}

export interface PracticeGameConfig {
  scope: PracticeScope;
  continent?: PracticeContinent;
}

export interface PracticeGameState {
  config: PracticeGameConfig;
  entities: PracticeEntity[];
  currentIndex: number;
  completedIds: string[];
  errorCount: number;
  startedAt: number | null;
  elapsedMilliseconds: number;
  finished: boolean;
}

export interface PracticeRecord {
  scopeKey: string;
  entityCount: number;
  errors: number;
  elapsedMilliseconds: number;
  completedAt: string;
}

export type PracticeAnswerOutcome = 'correct' | 'incorrect' | 'empty' | 'ignored';

export interface PracticeAnswerResult {
  state: PracticeGameState;
  outcome: PracticeAnswerOutcome;
}
