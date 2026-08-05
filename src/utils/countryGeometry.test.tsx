import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CountryShape } from '../components/CountryGame/CountryShape';
import { countries } from '../data/countries';
import type { Country, GeoMultiPolygonCoordinates } from '../types';
import {
  createProjectedCountryMap,
  getCountryGeometry,
  getFeatureByIso3,
  getFeatureGeometryId,
  getMainLandmass,
  getRegionalMapFeatures,
  worldCountryGeoData,
} from './countryGeometry';

function findCountry(code: string): Country {
  const country = countries.find((candidate) => candidate.code === code);
  if (!country) throw new Error(`No existe el país ${code}.`);
  return country;
}

function projectCountry(country: Country, width = 820, height = 430) {
  return createProjectedCountryMap(
    [{ countryCode: country.code, geometryId: country.geometryId, feature: getCountryGeometry(country) }],
    { width, height, mainTerritoryOnly: true },
  );
}

function pathAspectRatio(path: string): number {
  const values = [...path.matchAll(/-?\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
  const xValues = values.filter((_, index) => index % 2 === 0);
  const yValues = values.filter((_, index) => index % 2 === 1);
  return (Math.max(...xValues) - Math.min(...xValues)) / (Math.max(...yValues) - Math.min(...yValues));
}

function hasSuspiciousHorizontalSegment(path: string, width: number, height: number): boolean {
  const subpaths = path.split('M').filter(Boolean);
  return subpaths.some((subpath) => {
    const values = [...subpath.matchAll(/-?\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
    const points = Array.from({ length: Math.floor(values.length / 2) }, (_, index) => ({
      x: values[index * 2],
      y: values[index * 2 + 1],
    }));
    const segments = points.map((point, index) => [point, points[(index + 1) % points.length]] as const);
    return segments.some(([first, second]) =>
      Math.abs(first.x - second.x) > width * 0.75
      && Math.abs(first.y - second.y) < 5
      && Math.min(first.x, second.x) < width
      && Math.max(first.x, second.x) > 0
      && first.y >= 0
      && first.y <= height,
    );
  });
}

describe('correspondencia ISO-3', () => {
  it('encuentra por ISO Alpha-3 todos los países jugables del catálogo', () => {
    for (const country of countries) {
      expect(getFeatureByIso3(country.geometryId), `${country.name} (${country.geometryId})`).toBeDefined();
    }
  });

  it('relaciona Suiza, Berna y CHE con la misma pregunta y geometría', () => {
    const switzerland = findCountry('CH');
    const feature = getCountryGeometry(switzerland);

    expect(switzerland.name).toBe('Suiza');
    expect(switzerland.capital).toBe('Berna');
    expect(switzerland.geometryId).toBe('CHE');
    expect(getFeatureGeometryId(feature)).toBe('CHE');
    expect(feature.properties.NAME).toBe('Switzerland');
  });
});

describe('mapa regional', () => {
  it('incluye el país correcto y su contexto geográfico', () => {
    const portugal = findCountry('PT');
    const features = getRegionalMapFeatures(portugal, countries, worldCountryGeoData);
    const markup = renderToStaticMarkup(<CountryShape country={portugal} mode="map" />);

    expect(features.length).toBe(18);
    expect(markup).toContain('data-geometry-id="PRT"');
    expect(markup).toContain('data-geometry-id="ESP"');
  });

  it('encuadra varios países cercanos sin ocultar el objetivo', () => {
    const portugal = findCountry('PT');
    const markup = renderToStaticMarkup(<CountryShape country={portugal} mode="map" />);

    expect((markup.match(/country-shape__context/g) ?? []).length).toBeGreaterThanOrEqual(15);
    expect(markup).toContain('data-geometry-id="FRA"');
    expect(markup).toContain('data-geometry-id="MAR"');
  });

  it('incluye países de contexto aunque no sean respuestas del juego', () => {
    const saudiArabia = findCountry('SA');
    const contextIds = new Set(
      getRegionalMapFeatures(saudiArabia, countries, worldCountryGeoData).map(getFeatureGeometryId),
    );

    expect(contextIds).toContain('SAU');
    expect(contextIds).toContain('OMN');
    expect(contextIds).toContain('YEM');
    expect(contextIds).toContain('IRQ');
    expect(contextIds).toContain('KWT');
  });

  it('mantiene el país objetivo visible aunque el contexto sea muy amplio', () => {
    const thailand = findCountry('TH');
    const features = getRegionalMapFeatures(thailand, countries, worldCountryGeoData);
    const entries = features.map((feature) => ({
      feature,
      geometryId: getFeatureGeometryId(feature),
      countryCode: countries.find((candidate) => candidate.geometryId === getFeatureGeometryId(feature))?.code
        ?? getFeatureGeometryId(feature),
    }));
    const projection = createProjectedCountryMap(entries, {
      mainTerritoryOnly: true,
      focusGeometryId: thailand.geometryId,
    });
    const targetPath = projection.paths.find((entry) => entry.geometryId === thailand.geometryId);

    expect(targetPath).toBeDefined();
    expect(pathAspectRatio(targetPath?.path ?? '')).toBeGreaterThan(0);
    const values = [...(targetPath?.path ?? '').matchAll(/-?\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
    const yValues = values.filter((_, index) => index % 2 === 1);
    expect(Math.max(...yValues) - Math.min(...yValues)).toBeGreaterThan(150);
    const suspiciousGeometryIds = projection.paths
      .filter((entry) => hasSuspiciousHorizontalSegment(entry.path, projection.width, projection.height))
      .map((entry) => entry.geometryId);
    expect(suspiciousGeometryIds).toEqual([]);
  });
});

describe('siluetas GeoJSON', () => {
  it('renderiza solo el país, sin vecinos ni etiquetas y con aspect ratio seguro', () => {
    const portugal = findCountry('PT');
    const markup = renderToStaticMarkup(<CountryShape country={portugal} mode="silhouette" />);

    expect(markup).toContain('data-geometry-id="PRT"');
    expect(markup).toContain('preserveAspectRatio="xMidYMid meet"');
    expect(markup).not.toContain('data-geometry-id="ESP"');
    expect(markup).not.toContain('<text');
    expect((markup.match(/<path/g) ?? [])).toHaveLength(1);
  });

  it('conserva todos los polígonos de Indonesia', () => {
    const indonesia = findCountry('ID');
    const feature = getCountryGeometry(indonesia);
    const polygonCount = (feature.geometry.coordinates as GeoMultiPolygonCoordinates).length;
    const projection = projectCountry(indonesia);

    expect(feature.geometry.type).toBe('MultiPolygon');
    expect(polygonCount).toBeGreaterThan(10);
    expect((projection.paths[0].path.match(/M/g) ?? []).length).toBeGreaterThanOrEqual(polygonCount);
  });

  it('solo separa la masa continental en países con territorios remotos', () => {
    const unitedStates = findCountry('US');
    const indonesia = findCountry('ID');

    expect(getMainLandmass(getCountryGeometry(unitedStates), unitedStates.code).geometry.type).toBe('Polygon');
    expect(getMainLandmass(getCountryGeometry(indonesia), indonesia.code).geometry.type).toBe('MultiPolygon');
  });

  it('genera rutas detalladas, no vacías ni sustituidas por un rectángulo', () => {
    const switzerlandPath = projectCountry(findCountry('CH')).paths[0].path;

    expect(switzerlandPath).not.toBe('');
    expect(switzerlandPath).not.toContain('NaN');
    expect((switzerlandPath.match(/L/g) ?? []).length).toBeGreaterThan(30);
    expect((switzerlandPath.match(/M/g) ?? []).length).toBeGreaterThanOrEqual(1);
  });

  it('no sustituye el contorno real por una caja o un polígono de cuatro puntos', () => {
    const italyPath = projectCountry(findCountry('IT')).paths[0].path;

    expect((italyPath.match(/L/g) ?? []).length).toBeGreaterThan(100);
    expect(new Set(italyPath.match(/-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?/g) ?? []).size).toBeGreaterThan(100);
  });

  it('mantiene la proporción al cambiar el espacio disponible', () => {
    const spain = findCountry('ES');
    const wideRatio = pathAspectRatio(projectCountry(spain, 800, 400).paths[0].path);
    const tallRatio = pathAspectRatio(projectCountry(spain, 400, 800).paths[0].path);

    expect(Math.abs(wideRatio - tallRatio) / wideRatio).toBeLessThan(0.001);
  });

  it.each(['CH', 'AT', 'IT', 'CL', 'NO', 'HR', 'GR', 'JP', 'ID', 'PH', 'US', 'FR', 'NP'])(
    'genera una ruta válida para %s',
    (countryCode) => {
      const projection = projectCountry(findCountry(countryCode));
      expect(projection.paths).toHaveLength(1);
      expect(projection.paths[0].path.length).toBeGreaterThan(20);
    },
  );
});
