import type { Country } from '../types';
import { countries } from './countries';

function mediumFlagCountry(
  code: string,
  name: string,
  capital: string,
  continent: string,
  subregion: string,
  flagFeatures: string[],
  similarFlagCodes: string[] = [],
): Country {
  return {
    code,
    name,
    capital,
    continent,
    subregion,
    neighbors: [],
    geometryId: '',
    recognitionLevel: 'medium',
    flagFeatures,
    similarFlagCodes,
    similarShapeCodes: [],
    flagUrl: `https://flagcdn.com/w640/${code.toLowerCase()}.png`,
  };
}

function rareFlagCountry(
  code: string,
  name: string,
  capital: string,
  continent: string,
  subregion: string,
  flagFeatures: string[],
  similarFlagCodes: string[] = [],
): Country {
  return {
    code,
    name,
    capital,
    continent,
    subregion,
    neighbors: [],
    geometryId: '',
    recognitionLevel: 'hard',
    flagFeatures,
    similarFlagCodes,
    similarShapeCodes: [],
    isRareFlag: true,
    flagUrl: `https://flagcdn.com/w640/${code.toLowerCase()}.png`,
  };
}

// Catálogo exclusivo del quiz. Se mantiene separado del modo de mapas para que
// territorios muy pequeños no aparezcan como siluetas prácticamente invisibles.
export const mediumFlagCountries: Country[] = [
  mediumFlagCountry('HU', 'Hungría', 'Budapest', 'Europe', 'Central Europe', ['horizontal', 'red', 'white', 'green', 'tricolor'], ['BG']),
  mediumFlagCountry('BG', 'Bulgaria', 'Sofía', 'Europe', 'Eastern Europe', ['horizontal', 'white', 'green', 'red', 'tricolor'], ['HU']),
  mediumFlagCountry('SK', 'Eslovaquia', 'Bratislava', 'Europe', 'Central Europe', ['horizontal', 'white', 'blue', 'red', 'coat-of-arms'], ['SI', 'RS', 'HR']),
  mediumFlagCountry('SI', 'Eslovenia', 'Liubliana', 'Europe', 'Southern Europe', ['horizontal', 'white', 'blue', 'red', 'coat-of-arms'], ['SK', 'RS', 'HR']),
  mediumFlagCountry('EE', 'Estonia', 'Tallin', 'Europe', 'Northern Europe', ['horizontal', 'blue', 'black', 'white', 'tricolor']),
  mediumFlagCountry('LT', 'Lituania', 'Vilna', 'Europe', 'Northern Europe', ['horizontal', 'yellow', 'green', 'red', 'tricolor'], ['BO', 'GH']),
  mediumFlagCountry('LV', 'Letonia', 'Riga', 'Europe', 'Northern Europe', ['horizontal', 'red', 'white', 'bicolor'], ['AT']),
  mediumFlagCountry('CM', 'Camerún', 'Yaundé', 'Africa', 'Central Africa', ['vertical', 'green', 'red', 'yellow', 'star'], ['SN']),
  mediumFlagCountry('UG', 'Uganda', 'Kampala', 'Africa', 'Eastern Africa', ['horizontal', 'black', 'yellow', 'red', 'white', 'stripes', 'bird']),
  mediumFlagCountry('ZW', 'Zimbabue', 'Harare', 'Africa', 'Eastern Africa', ['horizontal', 'green', 'yellow', 'red', 'black', 'white', 'triangle', 'star', 'bird'], ['MZ']),
  mediumFlagCountry('KZ', 'Kazajistán', 'Astaná', 'Asia', 'Central Asia', ['solid', 'blue', 'yellow', 'sun', 'eagle']),
  mediumFlagCountry('QA', 'Catar', 'Doha', 'Asia', 'Western Asia', ['serrated', 'white', 'maroon', 'bicolor']),
  mediumFlagCountry('IQ', 'Irak', 'Bagdad', 'Asia', 'Western Asia', ['horizontal', 'red', 'white', 'black', 'green', 'script'], ['EG']),
  mediumFlagCountry('MM', 'Myanmar', 'Naipyidó', 'Asia', 'South-eastern Asia', ['horizontal', 'yellow', 'green', 'red', 'white', 'star'], ['GH', 'BO']),
  mediumFlagCountry('GT', 'Guatemala', 'Ciudad de Guatemala', 'North America', 'Central America', ['vertical', 'blue', 'white', 'coat-of-arms']),
];

export const rareFlagCountries: Country[] = [
  rareFlagCountry('AL', 'Albania', 'Tirana', 'Europe', 'Southern Europe', ['solid', 'red', 'black', 'eagle'], ['ME']),
  rareFlagCountry('BA', 'Bosnia y Herzegovina', 'Sarajevo', 'Europe', 'Southern Europe', ['diagonal', 'blue', 'yellow', 'white', 'stars']),
  rareFlagCountry('MK', 'Macedonia del Norte', 'Skopie', 'Europe', 'Southern Europe', ['solid', 'red', 'yellow', 'sun', 'rays'], ['KG']),
  rareFlagCountry('ME', 'Montenegro', 'Podgorica', 'Europe', 'Southern Europe', ['border', 'red', 'yellow', 'coat-of-arms'], ['AL', 'RS']),

  rareFlagCountry('SC', 'Seychelles', 'Victoria', 'Africa', 'Eastern Africa', ['diagonal', 'blue', 'yellow', 'red', 'white', 'green'], ['NA', 'SB']),
  rareFlagCountry('KM', 'Comoras', 'Moroni', 'Africa', 'Eastern Africa', ['horizontal', 'yellow', 'white', 'red', 'blue', 'green', 'triangle', 'crescent', 'stars'], ['DJ']),
  rareFlagCountry('SZ', 'Esuatini', 'Mbabane', 'Africa', 'Southern Africa', ['horizontal', 'blue', 'red', 'yellow', 'shield'], ['KE', 'LS']),
  rareFlagCountry('LS', 'Lesoto', 'Maseru', 'Africa', 'Southern Africa', ['horizontal', 'blue', 'white', 'green', 'symbol'], ['BW', 'SZ']),
  rareFlagCountry('MZ', 'Mozambique', 'Maputo', 'Africa', 'Eastern Africa', ['horizontal', 'green', 'black', 'yellow', 'white', 'red', 'triangle', 'star', 'symbol']),
  rareFlagCountry('AO', 'Angola', 'Luanda', 'Africa', 'Central Africa', ['horizontal', 'red', 'black', 'yellow', 'symbol'], ['PG']),
  rareFlagCountry('BW', 'Botsuana', 'Gaborone', 'Africa', 'Southern Africa', ['horizontal', 'blue', 'black', 'white', 'stripes'], ['LS']),
  rareFlagCountry('NA', 'Namibia', 'Windhoek', 'Africa', 'Southern Africa', ['diagonal', 'red', 'white', 'green', 'blue', 'sun'], ['SC', 'TZ']),
  rareFlagCountry('RW', 'Ruanda', 'Kigali', 'Africa', 'Eastern Africa', ['horizontal', 'blue', 'yellow', 'green', 'sun'], ['ET']),
  rareFlagCountry('BI', 'Burundi', 'Gitega', 'Africa', 'Eastern Africa', ['saltire', 'white', 'red', 'green', 'circle', 'stars'], ['JM']),
  rareFlagCountry('DJ', 'Yibuti', 'Yibuti', 'Africa', 'Eastern Africa', ['horizontal', 'blue', 'green', 'white', 'triangle', 'red', 'star'], ['KM', 'ER']),
  rareFlagCountry('ER', 'Eritrea', 'Asmara', 'Africa', 'Eastern Africa', ['triangle', 'red', 'green', 'blue', 'yellow', 'symbol'], ['DJ']),

  rareFlagCountry('BT', 'Bután', 'Timbu', 'Asia', 'Southern Asia', ['diagonal', 'yellow', 'orange', 'white', 'dragon'], ['BN']),
  rareFlagCountry('BN', 'Brunéi', 'Bandar Seri Begawan', 'Asia', 'South-eastern Asia', ['diagonal', 'yellow', 'white', 'black', 'red', 'coat-of-arms'], ['BT']),
  rareFlagCountry('KH', 'Camboya', 'Nom Pen', 'Asia', 'South-eastern Asia', ['horizontal', 'blue', 'red', 'white', 'temple'], ['LA']),
  rareFlagCountry('LA', 'Laos', 'Vientián', 'Asia', 'South-eastern Asia', ['horizontal', 'red', 'blue', 'white', 'circle'], ['KH']),
  rareFlagCountry('KG', 'Kirguistán', 'Biskek', 'Asia', 'Central Asia', ['solid', 'red', 'yellow', 'sun'], ['MK']),
  rareFlagCountry('TM', 'Turkmenistán', 'Asjabad', 'Asia', 'Central Asia', ['solid', 'green', 'red', 'carpet', 'crescent', 'stars'], ['UZ']),
  rareFlagCountry('UZ', 'Uzbekistán', 'Taskent', 'Asia', 'Central Asia', ['horizontal', 'blue', 'white', 'green', 'red', 'crescent', 'stars'], ['TM']),

  rareFlagCountry('VU', 'Vanuatu', 'Port Vila', 'Oceania', 'Melanesia', ['horizontal', 'red', 'green', 'black', 'yellow', 'chevron', 'symbol'], ['GY']),
  rareFlagCountry('SB', 'Islas Salomón', 'Honiara', 'Oceania', 'Melanesia', ['diagonal', 'blue', 'green', 'yellow', 'white', 'stars'], ['SC']),
  rareFlagCountry('KI', 'Kiribati', 'Tarawa Sur', 'Oceania', 'Micronesia', ['horizontal', 'red', 'blue', 'white', 'yellow', 'sun', 'bird', 'waves']),
  rareFlagCountry('PW', 'Palaos', 'Ngerulmud', 'Oceania', 'Micronesia', ['solid', 'blue', 'yellow', 'circle'], ['JP', 'BD', 'FM']),
  rareFlagCountry('MH', 'Islas Marshall', 'Majuro', 'Oceania', 'Micronesia', ['diagonal', 'blue', 'white', 'orange', 'star'], ['NR']),
  rareFlagCountry('FM', 'Micronesia', 'Palikir', 'Oceania', 'Micronesia', ['solid', 'blue', 'white', 'stars'], ['PW']),
  rareFlagCountry('NR', 'Nauru', 'Yaren', 'Oceania', 'Micronesia', ['horizontal', 'blue', 'yellow', 'white', 'star'], ['MH']),
  rareFlagCountry('TO', 'Tonga', 'Nukualofa', 'Oceania', 'Polynesia', ['solid', 'red', 'white', 'canton', 'cross'], ['CH']),
  rareFlagCountry('WS', 'Samoa', 'Apia', 'Oceania', 'Polynesia', ['solid', 'red', 'blue', 'white', 'canton', 'stars'], ['AU', 'NZ']),

  rareFlagCountry('AG', 'Antigua y Barbuda', "Saint John's", 'North America', 'Caribbean', ['chevron', 'red', 'black', 'blue', 'white', 'yellow', 'sun'], ['VU']),
  rareFlagCountry('DM', 'Dominica', 'Roseau', 'North America', 'Caribbean', ['cross', 'green', 'yellow', 'black', 'white', 'red', 'stars', 'bird'], ['GD']),
  rareFlagCountry('GD', 'Granada', "Saint George's", 'North America', 'Caribbean', ['border', 'red', 'yellow', 'green', 'stars'], ['DM']),
  rareFlagCountry('LC', 'Santa Lucía', 'Castries', 'North America', 'Caribbean', ['solid', 'blue', 'black', 'white', 'yellow', 'triangle'], ['BS']),
  rareFlagCountry('BB', 'Barbados', 'Bridgetown', 'North America', 'Caribbean', ['vertical', 'blue', 'yellow', 'black', 'symbol']),
  rareFlagCountry('BS', 'Bahamas', 'Nassau', 'North America', 'Caribbean', ['horizontal', 'blue', 'yellow', 'black', 'triangle'], ['LC']),
  rareFlagCountry('TT', 'Trinidad y Tobago', 'Puerto España', 'North America', 'Caribbean', ['diagonal', 'red', 'black', 'white'], ['TZ']),
  rareFlagCountry('GY', 'Guyana', 'Georgetown', 'South America', 'South America', ['chevron', 'green', 'yellow', 'white', 'red', 'black'], ['VU']),

  rareFlagCountry('BZ', 'Belice', 'Belmopán', 'North America', 'Central America', ['horizontal', 'blue', 'red', 'coat-of-arms'], ['HT']),
  rareFlagCountry('HT', 'Haití', 'Puerto Príncipe', 'North America', 'Caribbean', ['horizontal', 'blue', 'red', 'white', 'coat-of-arms'], ['BZ']),
  rareFlagCountry('KN', 'San Cristóbal y Nieves', 'Basseterre', 'North America', 'Caribbean', ['diagonal', 'green', 'red', 'yellow', 'black', 'white', 'stars'], ['TT', 'TZ']),
  rareFlagCountry('VC', 'San Vicente y las Granadinas', 'Kingstown', 'North America', 'Caribbean', ['vertical', 'blue', 'yellow', 'green', 'diamonds']),
  rareFlagCountry('SR', 'Surinam', 'Paramaribo', 'South America', 'South America', ['horizontal', 'green', 'white', 'red', 'yellow', 'star']),

  rareFlagCountry('BJ', 'Benín', 'Porto Novo', 'Africa', 'Western Africa', ['vertical', 'green', 'yellow', 'red', 'tricolor'], ['GN', 'SN']),
  rareFlagCountry('BF', 'Burkina Faso', 'Uagadugú', 'Africa', 'Western Africa', ['horizontal', 'red', 'green', 'yellow', 'star'], ['GH', 'SN']),
  rareFlagCountry('GN', 'Guinea', 'Conakri', 'Africa', 'Western Africa', ['vertical', 'red', 'yellow', 'green', 'tricolor'], ['BJ', 'SN']),
  rareFlagCountry('GW', 'Guinea-Bisáu', 'Bisáu', 'Africa', 'Western Africa', ['vertical', 'red', 'yellow', 'green', 'black', 'star'], ['GN', 'SN']),
  rareFlagCountry('SL', 'Sierra Leona', 'Freetown', 'Africa', 'Western Africa', ['horizontal', 'green', 'white', 'blue', 'tricolor']),
  rareFlagCountry('CV', 'Cabo Verde', 'Praia', 'Africa', 'Western Africa', ['horizontal', 'blue', 'white', 'red', 'stripes', 'stars']),
  rareFlagCountry('ST', 'Santo Tomé y Príncipe', 'Santo Tomé', 'Africa', 'Central Africa', ['horizontal', 'green', 'yellow', 'red', 'triangle', 'stars'], ['GY']),

  rareFlagCountry('TL', 'Timor Oriental', 'Dili', 'Asia', 'South-eastern Asia', ['triangle', 'red', 'black', 'yellow', 'white', 'star']),
  rareFlagCountry('TJ', 'Tayikistán', 'Dusambé', 'Asia', 'Central Asia', ['horizontal', 'red', 'white', 'green', 'yellow', 'crown', 'stars']),
  rareFlagCountry('MV', 'Maldivas', 'Malé', 'Asia', 'Southern Asia', ['solid', 'red', 'green', 'white', 'crescent']),
];

export const flagCountries: Country[] = [...countries, ...mediumFlagCountries, ...rareFlagCountries];
