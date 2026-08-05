import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';

export interface Location {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
  imageCreditUrl: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface RoundScore {
  location: Location;
  selectedLocation: Location;
  isCorrect: boolean;
  points: number;
}

export type FlagDifficulty = 'easy' | 'medium' | 'hard';

export interface Country {
  code: string;
  name: string;
  capital: string;
  continent: string;
  subregion: string;
  neighbors: string[];
  geometryId: string;
  flagUrl: string;
  recognitionLevel: FlagDifficulty;
  flagFeatures: string[];
  similarFlagCodes: string[];
  isRareFlag?: boolean;
  similarShapeCodes: string[];
}

export interface FlagQuestion {
  country: Country;
  options: Country[];
}

export interface FlagRoundResult {
  country: Country;
  selectedCountry: Country;
  isCorrect: boolean;
}

export type CountryGameMode = 'map' | 'silhouette';

export interface CountryQuestionState {
  correctCountry: Country;
  options: Country[];
  selectedCountryCode: string | null;
  incorrectOptionCodes: string[];
  hintVisible: boolean;
  attempts: number;
  answered: boolean;
  pointsEarned: number;
}

export type GeoPosition = Position;
export type GeoPolygonCoordinates = Polygon['coordinates'];
export type GeoMultiPolygonCoordinates = MultiPolygon['coordinates'];
export type GeoGeometry = Polygon | MultiPolygon;
export type GeoFeature = Feature<GeoGeometry, Record<string, unknown>>;
export type GeoFeatureCollection = FeatureCollection<GeoGeometry, Record<string, unknown>>;
