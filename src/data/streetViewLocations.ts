import type { StreetViewLocation } from '../types/streetView';

type StreetViewLocationSeed = Pick<
  StreetViewLocation,
  | 'id'
  | 'internalName'
  | 'city'
  | 'country'
  | 'continent'
  | 'searchLatitude'
  | 'searchLongitude'
  | 'heading'
  | 'pitch'
  | 'zoom'
> & Partial<Pick<
  StreetViewLocation,
  'searchRadiusMeters' | 'maxPanoramaDistanceMeters' | 'enabled'
>>;

function defineStreetViewLocation(seed: StreetViewLocationSeed): StreetViewLocation {
  return {
    searchRadiusMeters: 200,
    maxPanoramaDistanceMeters: 300,
    enabled: true,
    ...seed,
  };
}

// Son coordenadas publicas del punto de interes, no coordenadas de un panorama.
// Cada entrada es una candidata: Google resuelve y valida el panorama real antes
// de usarla, incluida su distancia maxima y la existencia de enlaces navegables.
export const streetViewLocations: readonly StreetViewLocation[] = [
  // España (22)
  defineStreetViewLocation({ id: 'gran-via-madrid', internalName: 'Gran Vía', city: 'Madrid', country: 'España', continent: 'Europa', searchLatitude: 40.42004, searchLongitude: -3.70338, heading: 70, pitch: 2, zoom: 1 }),
  defineStreetViewLocation({ id: 'puerta-sol-madrid', internalName: 'Puerta del Sol', city: 'Madrid', country: 'España', continent: 'Europa', searchLatitude: 40.41695, searchLongitude: -3.70352, heading: 210, pitch: 1, zoom: 1 }),
  defineStreetViewLocation({ id: 'plaza-mayor-madrid', internalName: 'Plaza Mayor', city: 'Madrid', country: 'España', continent: 'Europa', searchLatitude: 40.41551, searchLongitude: -3.70739, heading: 25, pitch: 2, zoom: 1 }),
  defineStreetViewLocation({ id: 'sagrada-familia', internalName: 'Sagrada Familia', city: 'Barcelona', country: 'España', continent: 'Europa', searchLatitude: 41.40445, searchLongitude: 2.1743, heading: 330, pitch: 5, zoom: 1, searchRadiusMeters: 80, maxPanoramaDistanceMeters: 150 }),
  defineStreetViewLocation({ id: 'park-guell', internalName: 'Park Güell', city: 'Barcelona', country: 'España', continent: 'Europa', searchLatitude: 41.4145, searchLongitude: 2.15269, heading: 20, pitch: 4, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'plaza-espana-sevilla', internalName: 'Plaza de España', city: 'Sevilla', country: 'España', continent: 'Europa', searchLatitude: 37.37718, searchLongitude: -5.98689, heading: 75, pitch: 2, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'ciudad-artes-valencia', internalName: 'Ciudad de las Artes y las Ciencias', city: 'Valencia', country: 'España', continent: 'Europa', searchLatitude: 39.45487, searchLongitude: -0.35049, heading: 35, pitch: 2, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'pilar-zaragoza', internalName: 'Basílica del Pilar', city: 'Zaragoza', country: 'España', continent: 'Europa', searchLatitude: 41.65612, searchLongitude: -0.87734, heading: 15, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'acueducto-segovia', internalName: 'Acueducto de Segovia', city: 'Segovia', country: 'España', continent: 'Europa', searchLatitude: 40.94802, searchLongitude: -4.11772, heading: 270, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'plaza-mayor-salamanca', internalName: 'Plaza Mayor', city: 'Salamanca', country: 'España', continent: 'Europa', searchLatitude: 40.96499, searchLongitude: -5.66408, heading: 15, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'guggenheim-bilbao', internalName: 'Museo Guggenheim', city: 'Bilbao', country: 'España', continent: 'Europa', searchLatitude: 43.26868, searchLongitude: -2.93401, heading: 100, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'alicante-explanada-espana', internalName: 'Explanada de España', city: 'Alicante', country: 'España', continent: 'Europa', searchLatitude: 38.343, searchLongitude: -0.4828, heading: 85, pitch: 2, zoom: 1, searchRadiusMeters: 100, maxPanoramaDistanceMeters: 180 }),
  defineStreetViewLocation({ id: 'mezquita-cordoba', internalName: 'Mezquita-Catedral', city: 'Córdoba', country: 'España', continent: 'Europa', searchLatitude: 37.87892, searchLongitude: -4.77939, heading: 320, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'alhambra-granada', internalName: 'La Alhambra', city: 'Granada', country: 'España', continent: 'Europa', searchLatitude: 37.17608, searchLongitude: -3.58814, heading: 40, pitch: 5, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'alcazar-toledo', internalName: 'Alcázar de Toledo', city: 'Toledo', country: 'España', continent: 'Europa', searchLatitude: 39.85805, searchLongitude: -4.02059, heading: 185, pitch: 7, zoom: 1 }),
  defineStreetViewLocation({ id: 'madrid-puerta-alcala', internalName: 'Puerta de Alcalá', city: 'Madrid', country: 'España', continent: 'Europa', searchLatitude: 40.41999, searchLongitude: -3.68874, heading: 245, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'madrid-plaza-cibeles', internalName: 'Plaza de Cibeles', city: 'Madrid', country: 'España', continent: 'Europa', searchLatitude: 40.41935, searchLongitude: -3.69315, heading: 120, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'madrid-palacio-real', internalName: 'Palacio Real', city: 'Madrid', country: 'España', continent: 'Europa', searchLatitude: 40.41796, searchLongitude: -3.71431, heading: 300, pitch: 6, zoom: 1 }),
  defineStreetViewLocation({ id: 'madrid-santiago-bernabeu', internalName: 'Santiago Bernabéu', city: 'Madrid', country: 'España', continent: 'Europa', searchLatitude: 40.45306, searchLongitude: -3.68835, heading: 155, pitch: 7, zoom: 1 }),
  defineStreetViewLocation({ id: 'barcelona-casa-batllo', internalName: 'Casa Batlló', city: 'Barcelona', country: 'España', continent: 'Europa', searchLatitude: 41.39165, searchLongitude: 2.16493, heading: 110, pitch: 8, zoom: 1 }),
  defineStreetViewLocation({ id: 'sevilla-torre-del-oro', internalName: 'Torre del Oro', city: 'Sevilla', country: 'España', continent: 'Europa', searchLatitude: 37.3824, searchLongitude: -5.9963, heading: 195, pitch: 7, zoom: 1 }),
  defineStreetViewLocation({ id: 'burgos-catedral', internalName: 'Catedral de Burgos', city: 'Burgos', country: 'España', continent: 'Europa', searchLatitude: 42.34088, searchLongitude: -3.70434, heading: 45, pitch: 10, zoom: 1 }),

  // Resto de Europa (32)
  defineStreetViewLocation({ id: 'torre-eiffel', internalName: 'Torre Eiffel', city: 'París', country: 'Francia', continent: 'Europa', searchLatitude: 48.8593, searchLongitude: 2.2927, heading: 165, pitch: 5, zoom: 1, searchRadiusMeters: 80, maxPanoramaDistanceMeters: 150 }),
  defineStreetViewLocation({ id: 'coliseo-roma', internalName: 'Coliseo', city: 'Roma', country: 'Italia', continent: 'Europa', searchLatitude: 41.89021, searchLongitude: 12.49223, heading: 300, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'brandeburgo-berlin', internalName: 'Puerta de Brandeburgo', city: 'Berlín', country: 'Alemania', continent: 'Europa', searchLatitude: 52.51628, searchLongitude: 13.3777, heading: 95, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'big-ben-londres', internalName: 'Big Ben', city: 'Londres', country: 'Reino Unido', continent: 'Europa', searchLatitude: 51.50073, searchLongitude: -0.12463, heading: 20, pitch: 12, zoom: 1 }),
  defineStreetViewLocation({ id: 'comercio-lisboa', internalName: 'Plaza del Comercio', city: 'Lisboa', country: 'Portugal', continent: 'Europa', searchLatitude: 38.70775, searchLongitude: -9.13659, heading: 5, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'atomium-bruselas', internalName: 'Atomium', city: 'Bruselas', country: 'Bélgica', continent: 'Europa', searchLatitude: 50.89494, searchLongitude: 4.34155, heading: 350, pitch: 14, zoom: 1 }),
  defineStreetViewLocation({ id: 'dam-amsterdam', internalName: 'Plaza Dam', city: 'Ámsterdam', country: 'Países Bajos', continent: 'Europa', searchLatitude: 52.3731, searchLongitude: 4.8922, heading: 235, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'schonbrunn-viena', internalName: 'Palacio de Schönbrunn', city: 'Viena', country: 'Austria', continent: 'Europa', searchLatitude: 48.18452, searchLongitude: 16.31221, heading: 345, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'parlamento-budapest', internalName: 'Parlamento de Hungría', city: 'Budapest', country: 'Hungría', continent: 'Europa', searchLatitude: 47.50712, searchLongitude: 19.04567, heading: 210, pitch: 8, zoom: 1 }),
  defineStreetViewLocation({ id: 'puente-carlos-praga', internalName: 'Puente de Carlos', city: 'Praga', country: 'Chequia', continent: 'Europa', searchLatitude: 50.08648, searchLongitude: 14.41145, heading: 85, pitch: 2, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'paris-arco-triunfo', internalName: 'Arco del Triunfo', city: 'París', country: 'Francia', continent: 'Europa', searchLatitude: 48.87379, searchLongitude: 2.29503, heading: 130, pitch: 8, zoom: 1 }),
  defineStreetViewLocation({ id: 'paris-museo-louvre', internalName: 'Museo del Louvre', city: 'París', country: 'Francia', continent: 'Europa', searchLatitude: 48.86061, searchLongitude: 2.33764, heading: 280, pitch: 5, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'londres-tower-bridge', internalName: 'Tower Bridge', city: 'Londres', country: 'Reino Unido', continent: 'Europa', searchLatitude: 51.5055, searchLongitude: -0.0754, heading: 70, pitch: 6, zoom: 1 }),
  defineStreetViewLocation({ id: 'londres-buckingham-palace', internalName: 'Buckingham Palace', city: 'Londres', country: 'Reino Unido', continent: 'Europa', searchLatitude: 51.5014, searchLongitude: -0.1419, heading: 205, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'roma-fontana-trevi', internalName: 'Fontana di Trevi', city: 'Roma', country: 'Italia', continent: 'Europa', searchLatitude: 41.9009, searchLongitude: 12.4833, heading: 25, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'milan-catedral', internalName: 'Catedral de Milán', city: 'Milán', country: 'Italia', continent: 'Europa', searchLatitude: 45.4642, searchLongitude: 9.19, heading: 315, pitch: 9, zoom: 1 }),
  defineStreetViewLocation({ id: 'berlin-reichstag', internalName: 'Reichstag', city: 'Berlín', country: 'Alemania', continent: 'Europa', searchLatitude: 52.5186, searchLongitude: 13.3762, heading: 160, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'munich-marienplatz', internalName: 'Marienplatz', city: 'Múnich', country: 'Alemania', continent: 'Europa', searchLatitude: 48.13743, searchLongitude: 11.57549, heading: 260, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'lisboa-torre-belem', internalName: 'Torre de Belém', city: 'Lisboa', country: 'Portugal', continent: 'Europa', searchLatitude: 38.6916, searchLongitude: -9.216, heading: 100, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'bruselas-grand-place', internalName: 'Grand Place', city: 'Bruselas', country: 'Bélgica', continent: 'Europa', searchLatitude: 50.8467, searchLongitude: 4.3525, heading: 30, pitch: 6, zoom: 1 }),
  defineStreetViewLocation({ id: 'amsterdam-rijksmuseum', internalName: 'Rijksmuseum', city: 'Ámsterdam', country: 'Países Bajos', continent: 'Europa', searchLatitude: 52.36, searchLongitude: 4.8852, heading: 190, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'atenas-acropolis', internalName: 'Acrópolis', city: 'Atenas', country: 'Grecia', continent: 'Europa', searchLatitude: 37.9715, searchLongitude: 23.7257, heading: 335, pitch: 7, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'copenhague-nyhavn', internalName: 'Nyhavn', city: 'Copenhague', country: 'Dinamarca', continent: 'Europa', searchLatitude: 55.6799, searchLongitude: 12.591, heading: 115, pitch: 2, zoom: 1 }),
  defineStreetViewLocation({ id: 'estocolmo-ayuntamiento', internalName: 'Ayuntamiento de Estocolmo', city: 'Estocolmo', country: 'Suecia', continent: 'Europa', searchLatitude: 59.3275, searchLongitude: 18.0543, heading: 225, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'oslo-opera', internalName: 'Ópera de Oslo', city: 'Oslo', country: 'Noruega', continent: 'Europa', searchLatitude: 59.9075, searchLongitude: 10.7531, heading: 55, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'dublin-trinity-college', internalName: 'Trinity College', city: 'Dublín', country: 'Irlanda', continent: 'Europa', searchLatitude: 53.3438, searchLongitude: -6.2546, heading: 285, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'porto-ribeira', internalName: 'Ribeira y puente de Don Luis I', city: 'Oporto', country: 'Portugal', continent: 'Europa', searchLatitude: 41.1406, searchLongitude: -8.611, heading: 75, pitch: 4, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'varsovia-palacio-cultura', internalName: 'Palacio de la Cultura y la Ciencia', city: 'Varsovia', country: 'Polonia', continent: 'Europa', searchLatitude: 52.2318, searchLongitude: 21.006, heading: 40, pitch: 12, zoom: 1 }),
  defineStreetViewLocation({ id: 'helsinki-catedral', internalName: 'Catedral de Helsinki', city: 'Helsinki', country: 'Finlandia', continent: 'Europa', searchLatitude: 60.1699, searchLongitude: 24.9522, heading: 350, pitch: 8, zoom: 1 }),
  defineStreetViewLocation({ id: 'edimburgo-castillo', internalName: 'Castillo de Edimburgo', city: 'Edimburgo', country: 'Reino Unido', continent: 'Europa', searchLatitude: 55.9486, searchLongitude: -3.1999, heading: 260, pitch: 6, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'zurich-grossmunster', internalName: 'Grossmünster', city: 'Zúrich', country: 'Suiza', continent: 'Europa', searchLatitude: 47.3701, searchLongitude: 8.5441, heading: 65, pitch: 9, zoom: 1 }),
  defineStreetViewLocation({ id: 'dubrovnik-pile-gate', internalName: 'Puerta de Pile', city: 'Dubrovnik', country: 'Croacia', continent: 'Europa', searchLatitude: 42.641, searchLongitude: 18.1075, heading: 105, pitch: 3, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),

  // América del Norte (19)
  defineStreetViewLocation({ id: 'nueva-york-times-square', internalName: 'Times Square', city: 'Nueva York', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 40.758, searchLongitude: -73.9855, heading: 25, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'nueva-york-empire-state', internalName: 'Empire State Building', city: 'Nueva York', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 40.7484, searchLongitude: -73.9857, heading: 145, pitch: 12, zoom: 1 }),
  defineStreetViewLocation({ id: 'nueva-york-puente-brooklyn', internalName: 'Puente de Brooklyn', city: 'Nueva York', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 40.7061, searchLongitude: -73.9969, heading: 80, pitch: 4, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'washington-capitolio', internalName: 'Capitolio de Estados Unidos', city: 'Washington D. C.', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 38.8899, searchLongitude: -77.0091, heading: 275, pitch: 7, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'washington-monumento-lincoln', internalName: 'Monumento a Lincoln', city: 'Washington D. C.', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 38.8893, searchLongitude: -77.0502, heading: 95, pitch: 5, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'los-angeles-hollywood-boulevard', internalName: 'Hollywood Boulevard', city: 'Los Ángeles', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 34.1016, searchLongitude: -118.3267, heading: 240, pitch: 1, zoom: 1 }),
  defineStreetViewLocation({ id: 'los-angeles-santa-monica-pier', internalName: 'Santa Monica Pier', city: 'Los Ángeles', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 34.0099, searchLongitude: -118.496, heading: 180, pitch: 2, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'san-francisco-golden-gate', internalName: 'Golden Gate Bridge', city: 'San Francisco', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 37.8078, searchLongitude: -122.475, heading: 325, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'las-vegas-welcome-sign', internalName: 'Welcome to Fabulous Las Vegas', city: 'Las Vegas', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 36.082, searchLongitude: -115.1728, heading: 15, pitch: 2, zoom: 1, searchRadiusMeters: 100, maxPanoramaDistanceMeters: 180 }),
  defineStreetViewLocation({ id: 'chicago-millennium-park', internalName: 'Millennium Park', city: 'Chicago', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 41.8827, searchLongitude: -87.6233, heading: 210, pitch: 3, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'toronto-cn-tower', internalName: 'CN Tower', city: 'Toronto', country: 'Canadá', continent: 'América del Norte', searchLatitude: 43.6426, searchLongitude: -79.3871, heading: 130, pitch: 14, zoom: 1 }),
  defineStreetViewLocation({ id: 'ottawa-parlamento', internalName: 'Parlamento de Canadá', city: 'Ottawa', country: 'Canadá', continent: 'América del Norte', searchLatitude: 45.4236, searchLongitude: -75.7009, heading: 300, pitch: 6, zoom: 1 }),
  defineStreetViewLocation({ id: 'montreal-viejo', internalName: 'Viejo Montreal', city: 'Montreal', country: 'Canadá', continent: 'América del Norte', searchLatitude: 45.5046, searchLongitude: -73.5565, heading: 45, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'ciudad-mexico-bellas-artes', internalName: 'Palacio de Bellas Artes', city: 'Ciudad de México', country: 'México', continent: 'América del Norte', searchLatitude: 19.4352, searchLongitude: -99.1412, heading: 255, pitch: 6, zoom: 1 }),
  defineStreetViewLocation({ id: 'ciudad-mexico-angel-independencia', internalName: 'Ángel de la Independencia', city: 'Ciudad de México', country: 'México', continent: 'América del Norte', searchLatitude: 19.427, searchLongitude: -99.1677, heading: 105, pitch: 6, zoom: 1 }),
  defineStreetViewLocation({ id: 'seattle-space-needle', internalName: 'Space Needle', city: 'Seattle', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 47.6205, searchLongitude: -122.3493, heading: 120, pitch: 14, zoom: 1 }),
  defineStreetViewLocation({ id: 'miami-ocean-drive', internalName: 'Ocean Drive', city: 'Miami Beach', country: 'Estados Unidos', continent: 'América del Norte', searchLatitude: 25.7812, searchLongitude: -80.13, heading: 20, pitch: 2, zoom: 1 }),
  defineStreetViewLocation({ id: 'vancouver-canada-place', internalName: 'Canada Place', city: 'Vancouver', country: 'Canadá', continent: 'América del Norte', searchLatitude: 49.2888, searchLongitude: -123.1111, heading: 310, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'quebec-chateau-frontenac', internalName: 'Château Frontenac', city: 'Quebec', country: 'Canadá', continent: 'América del Norte', searchLatitude: 46.8119, searchLongitude: -71.2065, heading: 80, pitch: 9, zoom: 1 }),

  // América Central y América del Sur (16)
  defineStreetViewLocation({ id: 'buenos-aires-obelisco', internalName: 'Obelisco', city: 'Buenos Aires', country: 'Argentina', continent: 'América del Sur', searchLatitude: -34.6037, searchLongitude: -58.3816, heading: 35, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'rio-cristo-redentor', internalName: 'Cristo Redentor', city: 'Río de Janeiro', country: 'Brasil', continent: 'América del Sur', searchLatitude: -22.9519, searchLongitude: -43.2105, heading: 170, pitch: 8, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'rio-copacabana', internalName: 'Playa de Copacabana', city: 'Río de Janeiro', country: 'Brasil', continent: 'América del Sur', searchLatitude: -22.9711, searchLongitude: -43.1822, heading: 110, pitch: 1, zoom: 1 }),
  defineStreetViewLocation({ id: 'sao-paulo-avenida-paulista', internalName: 'Avenida Paulista', city: 'São Paulo', country: 'Brasil', continent: 'América del Sur', searchLatitude: -23.5614, searchLongitude: -46.6559, heading: 290, pitch: 2, zoom: 1 }),
  defineStreetViewLocation({ id: 'santiago-plaza-armas', internalName: 'Plaza de Armas', city: 'Santiago de Chile', country: 'Chile', continent: 'América del Sur', searchLatitude: -33.4372, searchLongitude: -70.6506, heading: 60, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'lima-plaza-mayor', internalName: 'Plaza Mayor', city: 'Lima', country: 'Perú', continent: 'América del Sur', searchLatitude: -12.0464, searchLongitude: -77.0428, heading: 220, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'cartagena-ciudad-amurallada', internalName: 'Ciudad Amurallada', city: 'Cartagena de Indias', country: 'Colombia', continent: 'América del Sur', searchLatitude: 10.4236, searchLongitude: -75.5503, heading: 145, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'bogota-plaza-bolivar', internalName: 'Plaza de Bolívar', city: 'Bogotá', country: 'Colombia', continent: 'América del Sur', searchLatitude: 4.5981, searchLongitude: -74.0758, heading: 315, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'ecuador-mitad-del-mundo', internalName: 'Mitad del Mundo', city: 'Quito', country: 'Ecuador', continent: 'América del Sur', searchLatitude: 0.0022, searchLongitude: -78.4558, heading: 185, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'quito-casco-historico', internalName: 'Casco histórico de Quito', city: 'Quito', country: 'Ecuador', continent: 'América del Sur', searchLatitude: -0.2201, searchLongitude: -78.5123, heading: 25, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'san-jose-teatro-nacional', internalName: 'Teatro Nacional de Costa Rica', city: 'San José', country: 'Costa Rica', continent: 'América Central', searchLatitude: 9.933, searchLongitude: -84.0768, heading: 260, pitch: 4, zoom: 1, searchRadiusMeters: 100, maxPanoramaDistanceMeters: 180 }),
  defineStreetViewLocation({ id: 'montevideo-palacio-salvo', internalName: 'Palacio Salvo', city: 'Montevideo', country: 'Uruguay', continent: 'América del Sur', searchLatitude: -34.9064, searchLongitude: -56.1982, heading: 35, pitch: 11, zoom: 1 }),
  defineStreetViewLocation({ id: 'medellin-plaza-botero', internalName: 'Plaza Botero', city: 'Medellín', country: 'Colombia', continent: 'América del Sur', searchLatitude: 6.2519, searchLongitude: -75.568, heading: 140, pitch: 3, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'panama-casco-antiguo', internalName: 'Plaza de la Independencia', city: 'Ciudad de Panamá', country: 'Panamá', continent: 'América Central', searchLatitude: 8.9524, searchLongitude: -79.5347, heading: 45, pitch: 4, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'antigua-arco-santa-catalina', internalName: 'Arco de Santa Catalina', city: 'Antigua Guatemala', country: 'Guatemala', continent: 'América Central', searchLatitude: 14.5566, searchLongitude: -90.7337, heading: 185, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'buenos-aires-casa-rosada', internalName: 'Casa Rosada', city: 'Buenos Aires', country: 'Argentina', continent: 'América del Sur', searchLatitude: -34.6081, searchLongitude: -58.3703, heading: 105, pitch: 6, zoom: 1 }),

  // Asia (19)
  defineStreetViewLocation({ id: 'tokio-skytree', internalName: 'Tokyo Skytree', city: 'Tokio', country: 'Japón', continent: 'Asia', searchLatitude: 35.7104, searchLongitude: 139.8085, heading: 40, pitch: 10, zoom: 1, searchRadiusMeters: 100, maxPanoramaDistanceMeters: 180 }),
  defineStreetViewLocation({ id: 'tokio-torre', internalName: 'Torre de Tokio', city: 'Tokio', country: 'Japón', continent: 'Asia', searchLatitude: 35.6586, searchLongitude: 139.7454, heading: 215, pitch: 13, zoom: 1 }),
  defineStreetViewLocation({ id: 'osaka-castillo', internalName: 'Castillo de Osaka', city: 'Osaka', country: 'Japón', continent: 'Asia', searchLatitude: 34.6873, searchLongitude: 135.5262, heading: 330, pitch: 7, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'singapur-marina-bay-sands', internalName: 'Marina Bay Sands', city: 'Singapur', country: 'Singapur', continent: 'Asia', searchLatitude: 1.2834, searchLongitude: 103.8607, heading: 125, pitch: 9, zoom: 1 }),
  defineStreetViewLocation({ id: 'singapur-merlion-park', internalName: 'Merlion Park', city: 'Singapur', country: 'Singapur', continent: 'Asia', searchLatitude: 1.2868, searchLongitude: 103.8545, heading: 285, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'kuala-lumpur-petronas', internalName: 'Torres Petronas', city: 'Kuala Lumpur', country: 'Malasia', continent: 'Asia', searchLatitude: 3.1579, searchLongitude: 101.7116, heading: 195, pitch: 14, zoom: 1 }),
  defineStreetViewLocation({ id: 'taipei-101', internalName: 'Taipei 101', city: 'Taipéi', country: 'Taiwán', continent: 'Asia', searchLatitude: 25.03397, searchLongitude: 121.56447, heading: 75, pitch: 14, zoom: 1 }),
  defineStreetViewLocation({ id: 'seul-gyeongbokgung', internalName: 'Palacio Gyeongbokgung', city: 'Seúl', country: 'Corea del Sur', continent: 'Asia', searchLatitude: 37.5796, searchLongitude: 126.977, heading: 245, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'dubai-burj-khalifa', internalName: 'Burj Khalifa', city: 'Dubái', country: 'Emiratos Árabes Unidos', continent: 'Asia', searchLatitude: 25.1972, searchLongitude: 55.2744, heading: 20, pitch: 15, zoom: 1 }),
  defineStreetViewLocation({ id: 'nueva-delhi-puerta-india', internalName: 'Puerta de la India', city: 'Nueva Delhi', country: 'India', continent: 'Asia', searchLatitude: 28.6129, searchLongitude: 77.2295, heading: 160, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'bangkok-wat-arun', internalName: 'Templo del Amanecer', city: 'Bangkok', country: 'Tailandia', continent: 'Asia', searchLatitude: 13.7437, searchLongitude: 100.4889, heading: 305, pitch: 7, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'yakarta-monumento-nacional', internalName: 'Monumento Nacional', city: 'Yakarta', country: 'Indonesia', continent: 'Asia', searchLatitude: -6.1754, searchLongitude: 106.8272, heading: 95, pitch: 12, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'tokio-cruce-shibuya', internalName: 'Cruce de Shibuya', city: 'Tokio', country: 'Japón', continent: 'Asia', searchLatitude: 35.6595, searchLongitude: 139.7005, heading: 35, pitch: 2, zoom: 1 }),
  defineStreetViewLocation({ id: 'hiroshima-cupula-bomba', internalName: 'Cúpula de la Bomba Atómica', city: 'Hiroshima', country: 'Japón', continent: 'Asia', searchLatitude: 34.3955, searchLongitude: 132.4536, heading: 320, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'kyoto-pagoda-yasaka', internalName: 'Pagoda de Yasaka', city: 'Kioto', country: 'Japón', continent: 'Asia', searchLatitude: 34.9985, searchLongitude: 135.778, heading: 190, pitch: 8, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'seul-dongdaemun-design-plaza', internalName: 'Dongdaemun Design Plaza', city: 'Seúl', country: 'Corea del Sur', continent: 'Asia', searchLatitude: 37.5665, searchLongitude: 127.009, heading: 115, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'taipei-chiang-kai-shek', internalName: 'Monumento a Chiang Kai-shek', city: 'Taipéi', country: 'Taiwán', continent: 'Asia', searchLatitude: 25.0346, searchLongitude: 121.5218, heading: 165, pitch: 7, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'singapur-gardens-by-bay', internalName: 'Gardens by the Bay', city: 'Singapur', country: 'Singapur', continent: 'Asia', searchLatitude: 1.2816, searchLongitude: 103.8636, heading: 35, pitch: 10, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'hong-kong-avenue-stars', internalName: 'Avenue of Stars', city: 'Hong Kong', country: 'Hong Kong', continent: 'Asia', searchLatitude: 22.2932, searchLongitude: 114.1745, heading: 310, pitch: 2, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),

  // África (11)
  defineStreetViewLocation({ id: 'johannesburgo-puente-mandela', internalName: 'Nelson Mandela Bridge', city: 'Johannesburgo', country: 'Sudáfrica', continent: 'África', searchLatitude: -26.1965, searchLongitude: 28.0345, heading: 230, pitch: 2, zoom: 1, searchRadiusMeters: 100, maxPanoramaDistanceMeters: 180 }),
  defineStreetViewLocation({ id: 'durban-moses-mabhida', internalName: 'Moses Mabhida Stadium', city: 'Durban', country: 'Sudáfrica', continent: 'África', searchLatitude: -29.8278, searchLongitude: 31.0283, heading: 180, pitch: 5, zoom: 1, searchRadiusMeters: 80, maxPanoramaDistanceMeters: 150 }),
  defineStreetViewLocation({ id: 'ciudad-cabo-waterfront', internalName: 'V&A Waterfront', city: 'Ciudad del Cabo', country: 'Sudáfrica', continent: 'África', searchLatitude: -33.9039, searchLongitude: 18.4207, heading: 175, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'pretoria-union-buildings', internalName: 'Union Buildings', city: 'Pretoria', country: 'Sudáfrica', continent: 'África', searchLatitude: -25.7402, searchLongitude: 28.2125, heading: 320, pitch: 6, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'accra-independence-square', internalName: 'Independence Square', city: 'Accra', country: 'Ghana', continent: 'África', searchLatitude: 5.5495, searchLongitude: -0.1922, heading: 115, pitch: 4, zoom: 1 }),
  defineStreetViewLocation({ id: 'nairobi-kicc', internalName: 'Kenyatta International Conference Centre', city: 'Nairobi', country: 'Kenia', continent: 'África', searchLatitude: -1.2884, searchLongitude: 36.8233, heading: 270, pitch: 10, zoom: 1 }),
  defineStreetViewLocation({ id: 'kampala-independence-monument', internalName: 'Independence Monument', city: 'Kampala', country: 'Uganda', continent: 'África', searchLatitude: 0.3137, searchLongitude: 32.5883, heading: 30, pitch: 3, zoom: 1, searchRadiusMeters: 100, maxPanoramaDistanceMeters: 180 }),
  defineStreetViewLocation({ id: 'soweto-mandela-house', internalName: 'Mandela House', city: 'Soweto', country: 'Sudáfrica', continent: 'África', searchLatitude: -26.2386, searchLongitude: 27.9089, heading: 285, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'ciudad-cabo-bo-kaap', internalName: 'Barrio de Bo-Kaap', city: 'Ciudad del Cabo', country: 'Sudáfrica', continent: 'África', searchLatitude: -33.9216, searchLongitude: 18.415, heading: 115, pitch: 2, zoom: 1 }),
  defineStreetViewLocation({ id: 'mombasa-fort-jesus', internalName: 'Fort Jesus', city: 'Mombasa', country: 'Kenia', continent: 'África', searchLatitude: -4.062, searchLongitude: 39.6792, heading: 230, pitch: 4, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'gaborone-tres-dikgosi', internalName: 'Monumento de los Tres Dikgosi', city: 'Gaborone', country: 'Botsuana', continent: 'África', searchLatitude: -24.6503, searchLongitude: 25.9088, heading: 165, pitch: 4, zoom: 1 }),

  // Oceanía (11)
  defineStreetViewLocation({ id: 'sidney-bondi-beach', internalName: 'Bondi Beach', city: 'Sídney', country: 'Australia', continent: 'Oceanía', searchLatitude: -33.8915, searchLongitude: 151.2767, heading: 205, pitch: 2, zoom: 1, searchRadiusMeters: 100, maxPanoramaDistanceMeters: 180 }),
  defineStreetViewLocation({ id: 'sidney-harbour-bridge', internalName: 'Sydney Harbour Bridge', city: 'Sídney', country: 'Australia', continent: 'Oceanía', searchLatitude: -33.8523, searchLongitude: 151.2108, heading: 65, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'melbourne-flinders-street', internalName: 'Flinders Street Station', city: 'Melbourne', country: 'Australia', continent: 'Oceanía', searchLatitude: -37.8183, searchLongitude: 144.9671, heading: 250, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'melbourne-queen-victoria-market', internalName: 'Queen Victoria Market', city: 'Melbourne', country: 'Australia', continent: 'Oceanía', searchLatitude: -37.8076, searchLongitude: 144.9568, heading: 105, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'canberra-parlamento', internalName: 'Parlamento de Australia', city: 'Canberra', country: 'Australia', continent: 'Oceanía', searchLatitude: -35.308, searchLongitude: 149.1245, heading: 340, pitch: 6, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'auckland-sky-tower', internalName: 'Sky Tower', city: 'Auckland', country: 'Nueva Zelanda', continent: 'Oceanía', searchLatitude: -36.8485, searchLongitude: 174.7633, heading: 155, pitch: 13, zoom: 1 }),
  defineStreetViewLocation({ id: 'wellington-waterfront', internalName: 'Wellington Waterfront', city: 'Wellington', country: 'Nueva Zelanda', continent: 'Oceanía', searchLatitude: -41.2894, searchLongitude: 174.7787, heading: 15, pitch: 2, zoom: 1 }),
  defineStreetViewLocation({ id: 'sidney-opera-house', internalName: 'Ópera de Sídney', city: 'Sídney', country: 'Australia', continent: 'Oceanía', searchLatitude: -33.8568, searchLongitude: 151.2153, heading: 85, pitch: 7, zoom: 1, searchRadiusMeters: 250, maxPanoramaDistanceMeters: 350 }),
  defineStreetViewLocation({ id: 'brisbane-story-bridge', internalName: 'Story Bridge', city: 'Brisbane', country: 'Australia', continent: 'Oceanía', searchLatitude: -27.4634, searchLongitude: 153.0353, heading: 45, pitch: 5, zoom: 1 }),
  defineStreetViewLocation({ id: 'perth-elizabeth-quay', internalName: 'Elizabeth Quay', city: 'Perth', country: 'Australia', continent: 'Oceanía', searchLatitude: -31.9583, searchLongitude: 115.8573, heading: 220, pitch: 3, zoom: 1 }),
  defineStreetViewLocation({ id: 'christchurch-cathedral-square', internalName: 'Cathedral Square', city: 'Christchurch', country: 'Nueva Zelanda', continent: 'Oceanía', searchLatitude: -43.5309, searchLongitude: 172.6365, heading: 145, pitch: 4, zoom: 1 }),
];
