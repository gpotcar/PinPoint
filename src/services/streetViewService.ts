import type {
  StreetViewLocation,
  StreetViewRound,
  StreetViewValidationResult,
} from '../types/streetView';
import { calculateDistance } from '../utils/distance';

export class StreetViewLookupError extends Error {
  constructor(
    message: string,
    public readonly code: 'ZERO_RESULTS' | 'QUOTA' | 'NETWORK' | 'INVALID_DATA' | 'UNKNOWN',
  ) {
    super(message);
    this.name = 'StreetViewLookupError';
  }
}

export function createFixedStreetViewRound(
  location: StreetViewLocation,
  panoramaId: string,
  correctLatitude: number,
  correctLongitude: number,
  navigationLinkCount = 1,
): StreetViewRound {
  return Object.freeze({
    location,
    panoramaId,
    correctLatitude,
    correctLongitude,
    heading: location.heading,
    pitch: location.pitch,
    zoom: location.zoom,
    navigationLinkCount,
  });
}

function normalizeLookupError(error: unknown): StreetViewLookupError {
  if (error instanceof StreetViewLookupError) return error;
  const message = error instanceof Error ? error.message : String(error);
  if (/ZERO_RESULTS/i.test(message)) return new StreetViewLookupError('No se encontró un panorama cercano.', 'ZERO_RESULTS');
  if (/OVER_QUERY_LIMIT|quota|billing/i.test(message)) return new StreetViewLookupError('La cuota de Google Maps no está disponible.', 'QUOTA');
  if (/network|fetch|load|offline/i.test(message)) return new StreetViewLookupError('No se pudo conectar con Google Maps.', 'NETWORK');
  return new StreetViewLookupError(message || 'Error desconocido de Street View.', 'UNKNOWN');
}

export function createStreetViewLocationRequest(
  location: StreetViewLocation,
  mapsLibrary: google.maps.StreetViewLibrary,
): google.maps.StreetViewLocationRequest {
  return {
    location: { lat: location.searchLatitude, lng: location.searchLongitude },
    radius: location.searchRadiusMeters,
    preference: mapsLibrary.StreetViewPreference.NEAREST,
    // Las PhotoSpheres de terceros son más propensas a desaparecer o no cargar
    // sus teselas. Esta primera versión usa solo colecciones oficiales.
    sources: [
      mapsLibrary.StreetViewSource.GOOGLE,
      mapsLibrary.StreetViewSource.OUTDOOR,
    ],
  };
}

export function createValidatedStreetViewRound(
  location: StreetViewLocation,
  panoramaId: string,
  correctLatitude: number,
  correctLongitude: number,
  navigationLinkCount: number,
): StreetViewRound {
  if (!location.enabled) {
    throw new StreetViewLookupError('La ubicacion esta deshabilitada.', 'INVALID_DATA');
  }
  const distanceKm = calculateDistance(
    { latitude: location.searchLatitude, longitude: location.searchLongitude },
    { latitude: correctLatitude, longitude: correctLongitude },
  );
  const distanceMeters = distanceKm * 1_000;
  if (distanceMeters > location.maxPanoramaDistanceMeters) {
    throw new StreetViewLookupError(
      `El panorama encontrado esta a ${Math.round(distanceMeters)} m del punto de busqueda.`,
      'INVALID_DATA',
    );
  }
  if (navigationLinkCount < 1) {
    throw new StreetViewLookupError('El panorama no tiene conexiones navegables.', 'INVALID_DATA');
  }
  return createFixedStreetViewRound(
    location,
    panoramaId,
    correctLatitude,
    correctLongitude,
    navigationLinkCount,
  );
}

export async function resolveStreetViewLocation(
  location: StreetViewLocation,
  mapsLibrary: google.maps.StreetViewLibrary,
): Promise<StreetViewRound> {
  try {
    const service = new mapsLibrary.StreetViewService();
    const response = await service.getPanorama(createStreetViewLocationRequest(location, mapsLibrary));
    const panoramaId = response.data.location?.pano;
    const latLng = response.data.location?.latLng;
    if (!panoramaId || !latLng) {
      throw new StreetViewLookupError('Google devolvió un panorama sin coordenadas.', 'INVALID_DATA');
    }
    const navigationLinkCount = response.data.links?.filter((link) => Boolean(link.pano)).length ?? 0;
    return createValidatedStreetViewRound(
      location,
      panoramaId,
      latLng.lat(),
      latLng.lng(),
      navigationLinkCount,
    );
  } catch (error) {
    throw normalizeLookupError(error);
  }
}

export interface AvailableStreetViewRound {
  round: StreetViewRound;
  rejectedLocationIds: string[];
}

export async function findAvailableStreetViewRound(
  candidates: readonly StreetViewLocation[],
  excludedLocationIds: ReadonlySet<string>,
  resolver: (location: StreetViewLocation) => Promise<StreetViewRound | null>,
  maxAttempts = Math.min(candidates.length, 25),
): Promise<AvailableStreetViewRound> {
  const rejectedLocationIds: string[] = [];
  let attempts = 0;
  for (const location of candidates) {
    if (excludedLocationIds.has(location.id)) continue;
    if (!location.enabled) {
      rejectedLocationIds.push(location.id);
      continue;
    }
    if (attempts >= maxAttempts) break;
    attempts += 1;
    try {
      const round = await resolver(location);
      if (round) return { round, rejectedLocationIds };
    } catch (error) {
      if (
        error instanceof StreetViewLookupError
        && error.code !== 'ZERO_RESULTS'
        && error.code !== 'INVALID_DATA'
      ) throw error;
      // Un punto sin panorama se descarta y la partida prueba el siguiente.
    }
    rejectedLocationIds.push(location.id);
  }
  throw new StreetViewLookupError('No quedan ubicaciones con panorama disponible.', 'ZERO_RESULTS');
}

export async function validateStreetViewCatalog(
  locations: readonly StreetViewLocation[],
  mapsLibrary: google.maps.StreetViewLibrary,
  onResult?: (result: StreetViewValidationResult) => void,
): Promise<StreetViewValidationResult[]> {
  const results: StreetViewValidationResult[] = [];
  for (const location of locations) {
    onResult?.({ location, status: 'checking' });
    let result: StreetViewValidationResult;
    try {
      const round = await resolveStreetViewLocation(location, mapsLibrary);
      result = {
        location,
        status: 'found',
        panoramaId: round.panoramaId,
        actualLatitude: round.correctLatitude,
        actualLongitude: round.correctLongitude,
        searchDistanceKm: calculateDistance(
          { latitude: location.searchLatitude, longitude: location.searchLongitude },
          { latitude: round.correctLatitude, longitude: round.correctLongitude },
        ),
        navigationLinkCount: round.navigationLinkCount,
        round,
      };
    } catch (error) {
      const lookupError = normalizeLookupError(error);
      result = {
        location,
        status: lookupError.code === 'ZERO_RESULTS'
          ? 'missing'
          : lookupError.code === 'INVALID_DATA'
            ? 'rejected'
            : 'error',
        message: lookupError.message,
      };
    }
    results.push(result);
    onResult?.(result);
  }
  return results;
}
