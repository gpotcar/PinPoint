import { geoArea, geoNaturalEarth1, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry, MultiPolygon, Polygon } from 'geojson';
import { feature as convertTopoJsonFeature } from 'topojson-client';
import usStatesTopologyData from 'us-atlas/states-albers-10m.json';
import worldCountriesData from '../data/worldCountries.json';
import { practiceCountries } from '../data/practiceCountries';
import { usStates } from '../data/usStates';
import type { PracticeEntity, PracticeUsState } from '../types/practice';

type PracticeGeometry = Polygon | MultiPolygon;
type PracticeFeature = Feature<PracticeGeometry, Record<string, unknown>>;
type PracticeFeatureCollection = FeatureCollection<PracticeGeometry, Record<string, unknown>>;

export interface PracticeProjectedPath {
  entityId: string;
  geometryId: string;
  name: string;
  path: string;
  center: [number, number];
  hitRadius: number;
  isTarget: boolean;
}

export interface PracticeProjectedMap {
  width: number;
  height: number;
  paths: PracticeProjectedPath[];
}

export const practiceWorldGeoData = worldCountriesData as unknown as PracticeFeatureCollection;

function isIsoAlpha3(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Z]{3}$/.test(value);
}

export function getPracticeFeatureGeometryId(feature: PracticeFeature): string {
  const isoAlpha3 = feature.properties.ISO_A3;
  if (isIsoAlpha3(isoAlpha3)) return isoAlpha3;
  const adminAlpha3 = feature.properties.ADM0_A3;
  return isIsoAlpha3(adminAlpha3) ? adminAlpha3 : '';
}

export function getPracticeWorldFeatureByIso3(iso3: string): PracticeFeature | undefined {
  return practiceWorldGeoData.features.find(
    (feature) => getPracticeFeatureGeometryId(feature) === iso3,
  );
}

export function hasPracticeCountryGeometry(entity: PracticeEntity): boolean {
  return Boolean(getPracticeWorldFeatureByIso3(entity.geometryId));
}

function asFeatureCollection(features: PracticeFeature[]): PracticeFeatureCollection {
  return { type: 'FeatureCollection', features };
}

function getMainLandmass(feature: PracticeFeature): PracticeFeature {
  if (feature.geometry.type === 'Polygon') return feature;

  const largestPolygon = feature.geometry.coordinates.reduce((largest, coordinates) => {
    const polygonFeature: PracticeFeature = {
      ...feature,
      geometry: { type: 'Polygon', coordinates },
    };
    return geoArea(polygonFeature) > geoArea(largest) ? polygonFeature : largest;
  }, {
    ...feature,
    geometry: { type: 'Polygon', coordinates: feature.geometry.coordinates[0] },
  } as PracticeFeature);

  return largestPolygon;
}

export function createPracticeWorldMap(
  targetEntities: readonly PracticeEntity[],
  width = 1200,
  height = 650,
): PracticeProjectedMap {
  const targetIds = new Set(targetEntities.map((entity) => entity.id));
  const targetFeatures = targetEntities.flatMap((entity) => {
    const feature = getPracticeWorldFeatureByIso3(entity.geometryId);
    return feature ? [feature] : [];
  });
  if (targetFeatures.length === 0) return { width, height, paths: [] };

  const projection = geoNaturalEarth1().fitExtent(
    [[28, 28], [width - 28, height - 28]],
    // Los territorios de ultramar no deben alejar el encuadre del continente.
    asFeatureCollection(targetFeatures.map(getMainLandmass)),
  );
  const pathGenerator = geoPath(projection);

  const paths = practiceCountries.flatMap((country) => {
    const feature = getPracticeWorldFeatureByIso3(country.geometryId);
    if (!feature) return [];
    const path = pathGenerator(feature);
    if (!path) return [];
    const [[minimumX, minimumY], [maximumX, maximumY]] = pathGenerator.bounds(feature);
    const isTarget = targetIds.has(country.id);
    const contextMargin = 36;
    const isVisibleContext = maximumX >= -contextMargin
      && minimumX <= width + contextMargin
      && maximumY >= -contextMargin
      && minimumY <= height + contextMargin;
    if (!isTarget && !isVisibleContext) return [];
    const [centerX, centerY] = pathGenerator.centroid(feature);
    const visualSpan = Math.max(maximumX - minimumX, maximumY - minimumY);
    return [{
      entityId: country.id,
      geometryId: country.geometryId,
      name: country.name,
      path,
      center: [centerX, centerY] as [number, number],
      hitRadius: visualSpan < 12 ? 10 : 0,
      isTarget,
    }];
  });

  // El contexto se dibuja primero para que nunca tape un país seleccionable.
  paths.sort((first, second) => Number(first.isTarget) - Number(second.isTarget));

  return { width, height, paths };
}

interface RawUsTopology {
  objects: { states: unknown };
}

const rawUsTopology = usStatesTopologyData as unknown as RawUsTopology;
const usTopology = usStatesTopologyData as unknown as Parameters<typeof convertTopoJsonFeature>[0];
const convertedUsStates = convertTopoJsonFeature(
  usTopology,
  rawUsTopology.objects.states as never,
) as unknown as FeatureCollection<Geometry, Record<string, unknown>>;
const usStateByFips = new Map<string, PracticeUsState>(
  usStates.map((state) => [state.fips, state]),
);

export const practiceUsStateFeatures: PracticeFeature[] = convertedUsStates.features.flatMap(
  (feature) => {
    const fips = String(feature.id ?? '').padStart(2, '0');
    if (!usStateByFips.has(fips)) return [];
    if (feature.geometry.type !== 'Polygon' && feature.geometry.type !== 'MultiPolygon') return [];
    return [{
      ...feature,
      id: fips,
      geometry: feature.geometry,
      properties: { ...feature.properties, FIPS: fips },
    } as PracticeFeature];
  },
);

export function hasPracticeUsStateGeometry(entity: PracticeEntity): boolean {
  return practiceUsStateFeatures.some((feature) => feature.id === entity.geometryId);
}

export function createPracticeUsMap(width = 975, height = 610): PracticeProjectedMap {
  const pathGenerator = geoPath(null);
  const paths = practiceUsStateFeatures.flatMap((feature) => {
    const fips = String(feature.id ?? '').padStart(2, '0');
    const state = usStateByFips.get(fips);
    const path = pathGenerator(feature);
    if (!state || !path) return [];
    const [centerX, centerY] = pathGenerator.centroid(feature);
    return [{
      entityId: state.id,
      geometryId: state.geometryId,
      name: state.name,
      path,
      center: [centerX, centerY] as [number, number],
      hitRadius: 0,
      isTarget: true,
    }];
  });
  return { width, height, paths };
}
