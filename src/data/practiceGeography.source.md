# Fuentes y criterio del modo Repaso de mapas

## Países

El modo utiliza las fronteras de `worldCountries.json`, procedentes de Natural
Earth 1:50m y documentadas en `worldCountries.source.md`. La relación se hace
por `ISO_A3` y, solo como respaldo controlado, por `ADM0_A3`.

El catálogo parte de una lista explícita de 195 Estados: los 193 miembros de
las Naciones Unidas, Palestina y Ciudad del Vaticano. Tuvalu queda registrado
como exclusión porque `worldCountries.json` no contiene una geometría `TUV`
seleccionable; por ello el total jugable es de 194. No se incorporan de forma
automática las 240 figuras del GeoJSON. Quedan fuera la Antártida, dependencias,
territorios de ultramar, entidades administrativas y Estados con reconocimiento
parcial que no forman parte de ese criterio. Todas las 194 entidades incluidas
tienen nombre en español e identificador ISO verificable.

América del Norte agrupa Norteamérica, América Central y el Caribe. Rusia se
clasifica en Europa; Turquía, Chipre, Armenia, Azerbaiyán, Georgia y Kazajistán
se clasifican en Asia. Esta clasificación se mantiene estable para que los
récords de cada región sean comparables.

## Estados de Estados Unidos

Las fronteras proceden de `us-atlas` 3.0.1, una redistribución TopoJSON de los
límites cartográficos de 2017 del U.S. Census Bureau. Se usa el archivo local
`states-albers-10m.json`, ya proyectado con `geoAlbersUsa` para mostrar Alaska,
Hawái y los 48 estados contiguos en un lienzo de 975 × 610.

- Proyecto: https://github.com/topojson/us-atlas
- Fuente del Census Bureau: https://www.census.gov/geographies/mapping-files/time-series/geo/carto-boundary-file.html
- Licencia de `us-atlas`: ISC

La topología contiene también Washington D. C.; se filtra por FIPS mediante un
catálogo explícito de exactamente 50 estados. No se incluyen el Distrito de
Columbia, Puerto Rico, Guam ni otros territorios.
