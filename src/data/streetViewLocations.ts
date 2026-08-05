import type { StreetViewLocation } from '../types/streetView';

// Coordenadas de búsqueda curadas junto al monumento. Antes de cada ronda Google
// valida el panorama y devuelve la coordenada exacta que se utilizará para puntuar.
export const streetViewLocations: readonly StreetViewLocation[] = [
  { id: 'gran-via-madrid', internalName: 'Gran Vía', city: 'Madrid', country: 'España', searchLatitude: 40.42004, searchLongitude: -3.70338, heading: 70, pitch: 2, zoom: 1 },
  { id: 'puerta-sol-madrid', internalName: 'Puerta del Sol', city: 'Madrid', country: 'España', searchLatitude: 40.41695, searchLongitude: -3.70352, heading: 210, pitch: 1, zoom: 1 },
  { id: 'plaza-mayor-madrid', internalName: 'Plaza Mayor', city: 'Madrid', country: 'España', searchLatitude: 40.41551, searchLongitude: -3.70739, heading: 25, pitch: 2, zoom: 1 },
  { id: 'sagrada-familia', internalName: 'Sagrada Familia', city: 'Barcelona', country: 'España', searchLatitude: 41.40363, searchLongitude: 2.17436, heading: 330, pitch: 12, zoom: 1 },
  { id: 'park-guell', internalName: 'Park Güell', city: 'Barcelona', country: 'España', searchLatitude: 41.4145, searchLongitude: 2.15269, heading: 20, pitch: 4, zoom: 1 },
  { id: 'plaza-espana-sevilla', internalName: 'Plaza de España', city: 'Sevilla', country: 'España', searchLatitude: 37.37718, searchLongitude: -5.98689, heading: 75, pitch: 2, zoom: 1 },
  { id: 'ciudad-artes-valencia', internalName: 'Ciudad de las Artes y las Ciencias', city: 'Valencia', country: 'España', searchLatitude: 39.45487, searchLongitude: -0.35049, heading: 35, pitch: 2, zoom: 1 },
  { id: 'pilar-zaragoza', internalName: 'Basílica del Pilar', city: 'Zaragoza', country: 'España', searchLatitude: 41.65612, searchLongitude: -0.87734, heading: 15, pitch: 5, zoom: 1 },
  { id: 'acueducto-segovia', internalName: 'Acueducto de Segovia', city: 'Segovia', country: 'España', searchLatitude: 40.94802, searchLongitude: -4.11772, heading: 270, pitch: 5, zoom: 1 },
  { id: 'plaza-mayor-salamanca', internalName: 'Plaza Mayor', city: 'Salamanca', country: 'España', searchLatitude: 40.96499, searchLongitude: -5.66408, heading: 15, pitch: 3, zoom: 1 },
  { id: 'guggenheim-bilbao', internalName: 'Museo Guggenheim', city: 'Bilbao', country: 'España', searchLatitude: 43.26868, searchLongitude: -2.93401, heading: 100, pitch: 5, zoom: 1 },
  { id: 'catedral-santiago', internalName: 'Catedral de Santiago', city: 'Santiago de Compostela', country: 'España', searchLatitude: 42.88059, searchLongitude: -8.54461, heading: 85, pitch: 8, zoom: 1 },
  { id: 'mezquita-cordoba', internalName: 'Mezquita-Catedral', city: 'Córdoba', country: 'España', searchLatitude: 37.87892, searchLongitude: -4.77939, heading: 320, pitch: 4, zoom: 1 },
  { id: 'alhambra-granada', internalName: 'La Alhambra', city: 'Granada', country: 'España', searchLatitude: 37.17608, searchLongitude: -3.58814, heading: 40, pitch: 5, zoom: 1 },
  { id: 'alcazar-toledo', internalName: 'Alcázar de Toledo', city: 'Toledo', country: 'España', searchLatitude: 39.85805, searchLongitude: -4.02059, heading: 185, pitch: 7, zoom: 1 },
  { id: 'torre-eiffel', internalName: 'Torre Eiffel', city: 'París', country: 'Francia', searchLatitude: 48.85837, searchLongitude: 2.29448, heading: 165, pitch: 12, zoom: 1 },
  { id: 'coliseo-roma', internalName: 'Coliseo', city: 'Roma', country: 'Italia', searchLatitude: 41.89021, searchLongitude: 12.49223, heading: 300, pitch: 5, zoom: 1 },
  { id: 'brandeburgo-berlin', internalName: 'Puerta de Brandeburgo', city: 'Berlín', country: 'Alemania', searchLatitude: 52.51628, searchLongitude: 13.3777, heading: 95, pitch: 3, zoom: 1 },
  { id: 'big-ben-londres', internalName: 'Big Ben', city: 'Londres', country: 'Reino Unido', searchLatitude: 51.50073, searchLongitude: -0.12463, heading: 20, pitch: 12, zoom: 1 },
  { id: 'comercio-lisboa', internalName: 'Plaza del Comercio', city: 'Lisboa', country: 'Portugal', searchLatitude: 38.70775, searchLongitude: -9.13659, heading: 5, pitch: 3, zoom: 1 },
  { id: 'atomium-bruselas', internalName: 'Atomium', city: 'Bruselas', country: 'Bélgica', searchLatitude: 50.89494, searchLongitude: 4.34155, heading: 350, pitch: 14, zoom: 1 },
  { id: 'dam-amsterdam', internalName: 'Plaza Dam', city: 'Ámsterdam', country: 'Países Bajos', searchLatitude: 52.3731, searchLongitude: 4.8922, heading: 235, pitch: 3, zoom: 1 },
  { id: 'schonbrunn-viena', internalName: 'Palacio de Schönbrunn', city: 'Viena', country: 'Austria', searchLatitude: 48.18452, searchLongitude: 16.31221, heading: 345, pitch: 4, zoom: 1 },
  { id: 'parlamento-budapest', internalName: 'Parlamento de Hungría', city: 'Budapest', country: 'Hungría', searchLatitude: 47.50712, searchLongitude: 19.04567, heading: 210, pitch: 8, zoom: 1 },
  { id: 'puente-carlos-praga', internalName: 'Puente de Carlos', city: 'Praga', country: 'Chequia', searchLatitude: 50.08648, searchLongitude: 14.41145, heading: 85, pitch: 2, zoom: 1 },
];
