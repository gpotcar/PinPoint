import { useMemo } from 'react';
import { countries } from '../../data/countries';
import type { Country, CountryGameMode } from '../../types';
import {
  createProjectedCountryMap,
  getFeatureGeometryId,
  getCountryGeometry,
  getRegionalMapFeatures,
  worldCountryGeoData,
} from '../../utils/countryGeometry';

interface CountryShapeProps {
  country: Country;
  mode: CountryGameMode;
}

export function CountryShape({ country, mode }: CountryShapeProps) {
  const projectedMap = useMemo(() => {
    try {
      if (mode === 'silhouette') {
        return createProjectedCountryMap(
          [{ countryCode: country.code, geometryId: country.geometryId, feature: getCountryGeometry(country) }],
          { mainTerritoryOnly: true },
        );
      }

      const features = getRegionalMapFeatures(country, countries, worldCountryGeoData);
      const entries = features.map((feature) => {
        const featureId = getFeatureGeometryId(feature);
        const catalogCountry = countries.find((candidate) => candidate.geometryId === featureId);
        return {
          feature,
          geometryId: featureId,
          countryCode: catalogCountry?.code ?? featureId,
        };
      });
      return createProjectedCountryMap(entries, {
        mainTerritoryOnly: true,
        focusGeometryId: country.geometryId,
      });
    } catch {
      return { paths: [], width: 820, height: 430 };
    }
  }, [country, mode]);

  if (projectedMap.paths.length === 0) {
    return (
      <div className="country-shape country-shape--error" role="img" aria-label="Geometría no disponible">
        <strong>No se ha podido cargar esta geometría</strong>
        <span>La pregunta puede continuar con las opciones.</span>
      </div>
    );
  }

  const label = mode === 'map'
    ? 'Mapa regional sin etiquetas con un país destacado'
    : 'Silueta de un país sin etiquetas ni contexto geográfico';

  return (
    <div className={`country-shape country-shape--${mode}`}>
      <svg viewBox={`0 0 ${projectedMap.width} ${projectedMap.height}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
        {projectedMap.paths.map((entry) => (
          <path
            className={mode === 'silhouette'
              ? 'country-shape__silhouette'
              : entry.geometryId === country.geometryId
                ? 'country-shape__target'
                : 'country-shape__context'}
            data-geometry-id={entry.geometryId}
            d={entry.path}
            fillRule="evenodd"
            key={entry.geometryId}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {mode === 'map' && <span className="country-shape__legend"><i /> País destacado</span>}
    </div>
  );
}
