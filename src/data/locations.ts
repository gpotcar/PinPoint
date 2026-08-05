import type { Location } from '../types';

const commonsImageUrl = (fileName: string): string =>
  `https://commons.wikimedia.org/wiki/Special:Redirect/file/${encodeURIComponent(fileName)}?width=1920`;

const commonsCreditUrl = (fileName: string): string =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(fileName)}`;

function famousLocation(
  location: Omit<Location, 'imageUrl' | 'imageCreditUrl'>,
  imageFileName: string,
): Location {
  return {
    ...location,
    imageUrl: commonsImageUrl(imageFileName),
    imageCreditUrl: commonsCreditUrl(imageFileName),
  };
}

// Catálogo curado: cada fotografía muestra un monumento o vista emblemática
// de la ciudad, en vez de una imagen genérica elegida por proximidad.
export const locations: Location[] = [
  famousLocation({ id: 'madrid', name: 'Madrid', region: 'Comunidad de Madrid', latitude: 40.4168, longitude: -3.7038 }, 'Palacio de Comunicaciones, Plaza de Cibeles, Madrid, España, 2017-05-18, DD 32-34 HDR.jpg'),
  famousLocation({ id: 'barcelona', name: 'Barcelona', region: 'Cataluña', latitude: 41.3874, longitude: 2.1686 }, 'Sagrada Familia March 2015-19bw.jpg'),
  famousLocation({ id: 'sevilla', name: 'Sevilla', region: 'Andalucía', latitude: 37.3891, longitude: -5.9845 }, 'Panoramica plaza españa sevilla.jpg'),
  famousLocation({ id: 'valencia', name: 'Valencia', region: 'Comunidad Valenciana', latitude: 39.4699, longitude: -0.3763 }, 'Museo Príncipe Felipe, Ciudad de las Artes y las Ciencias, Valencia, España, 2014-06-29, DD 59.JPG'),
  famousLocation({ id: 'bilbao', name: 'Bilbao', region: 'País Vasco', latitude: 43.2630, longitude: -2.9350 }, 'Guggenheim panoramic.jpg'),
  famousLocation({ id: 'santiago', name: 'Santiago de Compostela', region: 'Galicia', latitude: 42.8782, longitude: -8.5448 }, 'Santiago cathedral 2021.jpg'),
  famousLocation({ id: 'granada', name: 'Granada', region: 'Andalucía', latitude: 37.1773, longitude: -3.5986 }, 'Alhambra - Granada - 001 - Panorama.jpg'),
  famousLocation({ id: 'toledo', name: 'Toledo', region: 'Castilla-La Mancha', latitude: 39.8628, longitude: -4.0273 }, 'Toledo panoramic view.jpg'),
  famousLocation({ id: 'salamanca', name: 'Salamanca', region: 'Castilla y León', latitude: 40.9701, longitude: -5.6635 }, 'Salamanca Plaza Mayor.jpg'),
  famousLocation({ id: 'cordoba', name: 'Córdoba', region: 'Andalucía', latitude: 37.8882, longitude: -4.7794 }, 'Mezquita de Córdoba, exterior del muro de la quibla..jpg'),
  famousLocation({ id: 'san-sebastian', name: 'San Sebastián', region: 'País Vasco', latitude: 43.3183, longitude: -1.9812 }, 'Playa de la Concha, San Sebastián.jpg'),
  famousLocation({ id: 'malaga', name: 'Málaga', region: 'Andalucía', latitude: 36.7213, longitude: -4.4214 }, 'Alcazaba de Málaga desde el puerto edited.JPG'),
  famousLocation({ id: 'zaragoza', name: 'Zaragoza', region: 'Aragón', latitude: 41.6488, longitude: -0.8891 }, 'Zaragoza Catedral-Basílica del Pilar seen from Puente de Piedra.jpg'),
  famousLocation({ id: 'segovia', name: 'Segovia', region: 'Castilla y León', latitude: 40.9429, longitude: -4.1088 }, 'AcueductoSegoviaPanoLateral.jpg'),
  famousLocation({ id: 'cuenca', name: 'Cuenca', region: 'Castilla-La Mancha', latitude: 40.0704, longitude: -2.1374 }, 'Casas colgadas de Cuenca.JPG'),
  famousLocation({ id: 'palma', name: 'Palma', region: 'Islas Baleares', latitude: 39.5696, longitude: 2.6502 }, 'Catedral de Palma de Mallorca.jpg'),
  famousLocation({ id: 'las-palmas', name: 'Las Palmas de Gran Canaria', region: 'Canarias', latitude: 28.1235, longitude: -15.4363 }, 'Playa de las Canteras.jpg'),
  famousLocation({ id: 'oviedo', name: 'Oviedo', region: 'Asturias', latitude: 43.3614, longitude: -5.8494 }, 'Oviedo. Catedral - panoramio.jpg'),
  famousLocation({ id: 'caceres', name: 'Cáceres', region: 'Extremadura', latitude: 39.4753, longitude: -6.3724 }, 'Ciudad Monumental, Cáceres.JPG'),
  famousLocation({ id: 'girona', name: 'Girona', region: 'Cataluña', latitude: 41.9794, longitude: 2.8214 }, 'Panorama Girona Cases del Riu.jpg'),
];
