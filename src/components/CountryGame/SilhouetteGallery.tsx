import { geoIdentity, geoPath } from 'd3-geo';
import { useEffect, useMemo } from 'react';
import { countries } from '../../data/countries';
import type { Country } from '../../types';
import { getCountryGeometry, getFeatureGeometryId, getMainLandmass } from '../../utils/countryGeometry';
import { CountryShape } from './CountryShape';

const validationCountryCodes = ['CH', 'AT', 'IT', 'CL', 'NO', 'HR', 'GR', 'JP', 'ID', 'PH', 'US', 'FR', 'NP'];

function validationCountries(): Country[] {
  return validationCountryCodes.map((countryCode) => {
    const country = countries.find((candidate) => candidate.code === countryCode);
    if (!country) throw new Error(`No existe el país de validación ${countryCode}.`);
    return country;
  });
}

export function SilhouetteGallery() {
  const galleryCountries = useMemo(validationCountries, []);

  useEffect(() => {
    for (const country of galleryCountries) {
      const feature = getMainLandmass(getCountryGeometry(country), country.code);
      const projection = geoIdentity()
        .reflectY(true)
        .fitExtent([[24, 24], [776, 376]], feature);
      const pathGenerator = geoPath(projection);

      console.log({
        country: country.name,
        iso3: getFeatureGeometryId(feature),
        geometryType: feature.geometry.type,
        bounds: pathGenerator.bounds(feature),
        area: pathGenerator.area(feature),
      });
    }
  }, [galleryCountries]);

  return (
    <main className="silhouette-validation">
      <header>
        <p className="eyebrow">Página temporal de desarrollo</p>
        <h1>Validación de siluetas</h1>
        <p>Cada figura procede del mismo ISO-3 que su nombre y su capital.</p>
      </header>
      <section className="silhouette-validation__grid">
        {galleryCountries.map((country) => (
          <article key={country.code}>
            <CountryShape country={country} mode="silhouette" />
            <div>
              <strong>{country.name}</strong>
              <span>{country.geometryId} · {country.capital}</span>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
