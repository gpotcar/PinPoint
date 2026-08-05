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
  guess: Coordinates;
  distanceKm: number;
  points: number;
}
