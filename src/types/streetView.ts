import type { Coordinates } from './index';

export interface StreetViewLocation {
  id: string;
  internalName: string;
  city: string;
  country: string;
  searchLatitude: number;
  searchLongitude: number;
  panoramaId?: string;
  startLatitude?: number;
  startLongitude?: number;
  heading: number;
  pitch: number;
  zoom: number;
}

export interface StreetViewRound {
  readonly location: StreetViewLocation;
  readonly panoramaId: string;
  readonly correctLatitude: number;
  readonly correctLongitude: number;
  readonly heading: number;
  readonly pitch: number;
  readonly zoom: number;
}

export interface StreetViewRoundResult {
  round: StreetViewRound;
  guess: Coordinates;
  distanceKm: number;
  points: number;
}

export type StreetViewValidationStatus = 'pending' | 'checking' | 'found' | 'missing' | 'error';

export interface StreetViewValidationResult {
  location: StreetViewLocation;
  status: StreetViewValidationStatus;
  panoramaId?: string;
  actualLatitude?: number;
  actualLongitude?: number;
  searchDistanceKm?: number;
  round?: StreetViewRound;
  message?: string;
}
