import { geoIdentity, geoPath } from 'd3-geo';
import worldCountriesData from '../data/worldCountries.json';
import type {
  Country,
  GeoFeature,
  GeoFeatureCollection,
  GeoMultiPolygonCoordinates,
  GeoPolygonCoordinates,
  GeoPosition,
} from '../types';

export const worldCountryGeoData = worldCountriesData as unknown as GeoFeatureCollection;

export interface ProjectedCountryPath {
  geometryId: string;
  path: string;
}

export interface ProjectedCountryMap {
  paths: ProjectedCountryPath[];
  width: number;
  height: number;
}

export interface ProjectedFeatureEntry {
  countryCode: string;
  geometryId: string;
  feature: GeoFeature;
}

// Estos países contienen territorios muy alejados que harían diminuta su masa continental.
// No se aplica a archipiélagos: Japón, Indonesia, Filipinas, Grecia, etc. conservan todas sus islas.
const countriesWithRemoteTerritories = new Set([
  'ES', 'ESP',
  'FR', 'FRA',
  'NL', 'NLD',
  'PT', 'PRT',
  'US', 'USA',
]);
const REGIONAL_FEATURE_LIMIT = 18;
const REGIONAL_FRAMING_LIMIT = 9;
const MINIMUM_FOCUS_SPAN = 160;

function isIsoAlpha3(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Z]{3}$/.test(value);
}

export function getFeatureGeometryId(feature: GeoFeature): string {
  const isoAlpha3 = feature.properties.ISO_A3;
  if (isIsoAlpha3(isoAlpha3)) return isoAlpha3;

  const adminAlpha3 = feature.properties.ADM0_A3;
  return isIsoAlpha3(adminAlpha3) ? adminAlpha3 : '';
}

export function getFeatureByIso3(
  iso3: string,
  geoData: GeoFeatureCollection = worldCountryGeoData,
): GeoFeature | undefined {
  return geoData.features.find((feature) => getFeatureGeometryId(feature) === iso3);
}

export function getCountryGeometry(country: Country): GeoFeature {
  const feature = getFeatureByIso3(country.geometryId);
  if (!feature) throw new Error(`No se encontró la geometría ISO-3 ${country.geometryId} de ${country.name}.`);

  const featureIso3 = getFeatureGeometryId(feature);
  if (featureIso3 !== country.geometryId) {
    throw new Error(`La geometría ${featureIso3} no corresponde a ${country.name} (${country.geometryId}).`);
  }
  return feature;
}

export function hasCountryGeometry(country: Country): boolean {
  return Boolean(getFeatureByIso3(country.geometryId));
}

function geometryPolygons(feature: GeoFeature): GeoPolygonCoordinates[] {
  if (feature.geometry.type === 'Polygon') {
    return [feature.geometry.coordinates as GeoPolygonCoordinates];
  }
  return feature.geometry.coordinates as GeoMultiPolygonCoordinates;
}

function polygonArea(polygon: GeoPolygonCoordinates): number {
  const polygonFeature: GeoFeature = {
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: polygon },
  };
  return geoPath(geoIdentity()).area(polygonFeature);
}

export function getMainLandmass(feature: GeoFeature, countryCode: string): GeoFeature {
  if (
    feature.geometry.type !== 'MultiPolygon'
    || !countriesWithRemoteTerritories.has(countryCode)
  ) return feature;

  const polygons = geometryPolygons(feature);
  const largestPolygon = [...polygons].sort(
    (first, second) => polygonArea(second) - polygonArea(first),
  )[0];

  return {
    ...feature,
    geometry: {
      type: 'Polygon',
      coordinates: largestPolygon,
    },
  };
}

function allPositions(feature: GeoFeature): GeoPosition[] {
  return geometryPolygons(feature).flatMap((polygon) => polygon.flatMap((ring) => ring));
}

function normalizeLongitude(longitude: number): number {
  return ((longitude % 360) + 360) % 360;
}

function longitudeCut(positions: GeoPosition[]): number {
  const longitudes = positions.map(([longitude]) => normalizeLongitude(longitude)).sort((a, b) => a - b);
  if (longitudes.length < 2) return longitudes[0] ?? 0;

  let largestGap = -1;
  let cut = longitudes[0];
  for (let index = 0; index < longitudes.length; index += 1) {
    const current = longitudes[index];
    const next = index === longitudes.length - 1 ? longitudes[0] + 360 : longitudes[index + 1];
    const gap = next - current;
    if (gap > largestGap) {
      largestGap = gap;
      cut = normalizeLongitude(next);
    }
  }
  return cut;
}

function unwrapLongitude(longitude: number, cut: number): number {
  const normalized = normalizeLongitude(longitude);
  return normalized < cut ? normalized + 360 : normalized;
}

function featureCenter(feature: GeoFeature): GeoPosition {
  const positions = allPositions(feature);
  const cut = longitudeCut(positions);
  const longitudes = positions.map(([longitude]) => unwrapLongitude(longitude, cut));
  const latitudes = positions.map(([, latitude]) => latitude);
  const centerLongitude = (Math.min(...longitudes) + Math.max(...longitudes)) / 2;
  const normalizedLongitude = centerLongitude > 180 ? centerLongitude - 360 : centerLongitude;
  return [normalizedLongitude, (Math.min(...latitudes) + Math.max(...latitudes)) / 2];
}

function distanceBetweenFeatures(first: GeoFeature, second: GeoFeature): number {
  const [firstLongitude, firstLatitude] = featureCenter(first);
  const [secondLongitude, secondLatitude] = featureCenter(second);
  const longitudeDistance = Math.min(
    Math.abs(firstLongitude - secondLongitude),
    360 - Math.abs(firstLongitude - secondLongitude),
  );
  return Math.hypot(
    longitudeDistance * Math.cos((firstLatitude * Math.PI) / 180),
    firstLatitude - secondLatitude,
  );
}

export function getCountryGeometryDistance(first: Country, second: Country): number {
  const firstFeature = getFeatureByIso3(first.geometryId);
  const secondFeature = getFeatureByIso3(second.geometryId);
  if (!firstFeature || !secondFeature) return Number.POSITIVE_INFINITY;
  return distanceBetweenFeatures(
    getMainLandmass(firstFeature, first.code),
    getMainLandmass(secondFeature, second.code),
  );
}

export function getRegionalMapFeatures(
  country: Country,
  allCountries: Country[],
  geoData: GeoFeatureCollection,
): GeoFeature[] {
  const correctFeature = getFeatureByIso3(country.geometryId, geoData);
  if (!correctFeature) return [];
  const correctDistanceFeature = getMainLandmass(correctFeature, country.code);

  const selected: GeoFeature[] = [correctFeature];
  const selectedIds = new Set([country.geometryId]);

  const addCountries = (candidates: Country[], maximum: number) => {
    for (const candidate of candidates) {
      if (selected.length >= maximum || selectedIds.has(candidate.geometryId)) continue;
      const feature = getFeatureByIso3(candidate.geometryId, geoData);
      if (!feature) continue;
      selected.push(feature);
      selectedIds.add(candidate.geometryId);
    }
  };

  const neighbors = country.neighbors
    .map((code) => allCountries.find((candidate) => candidate.code === code))
    .filter((candidate): candidate is Country => Boolean(candidate));
  addCountries(neighbors, REGIONAL_FEATURE_LIMIT);

  // El contexto usa todo Natural Earth, aunque un país no forme parte del catálogo de respuestas.
  const nearestFeatures = geoData.features
    .filter((feature) => {
      const id = getFeatureGeometryId(feature);
      return id && !selectedIds.has(id);
    })
    .sort((first, second) => (
      distanceBetweenFeatures(
        correctDistanceFeature,
        getMainLandmass(first, getFeatureGeometryId(first)),
      ) - distanceBetweenFeatures(
        correctDistanceFeature,
        getMainLandmass(second, getFeatureGeometryId(second)),
      )
    ));

  for (const feature of nearestFeatures) {
    if (selected.length >= REGIONAL_FEATURE_LIMIT) break;
    const id = getFeatureGeometryId(feature);
    if (!id || selectedIds.has(id)) continue;
    selected.push(feature);
    selectedIds.add(id);
  }

  return selected;
}

export function createProjectedCountryMap(
  entries: ProjectedFeatureEntry[],
  options: {
    width?: number;
    height?: number;
    padding?: number;
    mainTerritoryOnly?: boolean;
    focusGeometryId?: string;
  } = {},
): ProjectedCountryMap {
  const width = options.width ?? 820;
  const height = options.height ?? 430;
  const padding = options.padding ?? 36;
  const prepared = entries.map(({ countryCode, geometryId, feature }) => ({
    geometryId,
    feature: options.mainTerritoryOnly ? getMainLandmass(feature, countryCode) : feature,
  }));
  if (prepared.length === 0) return { paths: [], width, height };

  const focusedEntry = prepared.find((entry) => entry.geometryId === options.focusGeometryId);
  const fitProjection = (
    framingGeometry: GeoFeature | GeoFeatureCollection,
    horizontalPadding: number,
    verticalPadding: number,
  ) => geoIdentity()
    .reflectY(true)
    .fitExtent(
      [
        [horizontalPadding, verticalPadding],
        [width - horizontalPadding, height - verticalPadding],
      ],
      framingGeometry,
    );

  let projection;
  if (focusedEntry) {
    const nearbyEntries = prepared
      .filter((entry) => entry.geometryId !== focusedEntry.geometryId)
      .sort((first, second) => (
        distanceBetweenFeatures(focusedEntry.feature, first.feature)
        - distanceBetweenFeatures(focusedEntry.feature, second.feature)
      ));
    const maximumFrameSize = Math.min(REGIONAL_FRAMING_LIMIT, nearbyEntries.length + 1);

    // Probamos desde el contexto más amplio hacia el más próximo. Conservamos
    // la primera vista que mantiene el país objetivo suficientemente legible.
    for (let frameSize = maximumFrameSize; frameSize >= 2; frameSize -= 1) {
      const framingGeometry: GeoFeatureCollection = {
        type: 'FeatureCollection',
        features: [focusedEntry.feature, ...nearbyEntries.slice(0, frameSize - 1).map((entry) => entry.feature)],
      };
      const candidateProjection = fitProjection(framingGeometry, padding, padding);
      const [[minimumX, minimumY], [maximumX, maximumY]] = geoPath(candidateProjection).bounds(focusedEntry.feature);
      const focusSpan = Math.max(maximumX - minimumX, maximumY - minimumY);
      if (focusSpan >= MINIMUM_FOCUS_SPAN) {
        projection = candidateProjection;
        break;
      }
    }

    // Para microestados o islas muy pequeñas, ampliamos alrededor del objetivo
    // sin obligarlo a encajar junto a un vecino de tamaño desproporcionado.
    projection ??= fitProjection(
      focusedEntry.feature,
      Math.max(padding, width * 0.25),
      Math.max(padding, height * 0.25),
    );
  } else {
    projection = fitProjection({
      type: 'FeatureCollection',
      features: prepared.map((entry) => entry.feature),
    }, padding, padding);
  }
  const pathGenerator = geoPath(projection);

  const paths = prepared.flatMap(({ geometryId, feature }) => {
    const path = pathGenerator(feature);
    return path ? [{ geometryId, path }] : [];
  });

  return { paths, width, height };
}

function geometryBounds(feature: GeoFeature, countryCode: string): [[number, number], [number, number]] {
  const visibleFeature = getMainLandmass(feature, countryCode);
  return geoPath(geoIdentity().reflectY(true)).bounds(visibleFeature);
}

export function getGeometryAspectRatio(feature: GeoFeature, countryCode: string): number {
  const [[minimumX, minimumY], [maximumX, maximumY]] = geometryBounds(feature, countryCode);
  return (maximumX - minimumX) / Math.max(maximumY - minimumY, 0.0001);
}

export function getGeometryVisualSize(feature: GeoFeature, countryCode: string): number {
  const visibleFeature = getMainLandmass(feature, countryCode);
  return Math.max(geoPath(geoIdentity().reflectY(true)).area(visibleFeature), 0.0001);
}
