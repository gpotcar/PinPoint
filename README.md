# PinPoint

PinPoint es un juego web de geografía inspirado en GeoGuessr y desarrollado como proyecto de portfolio. Reúne práctica cartográfica, retos de banderas, mapas, siluetas y panoramas interactivos.

## Tecnologías

- React 19 y TypeScript
- Vite
- Leaflet, React Leaflet y OpenStreetMap
- Google Maps JavaScript API y Google Street View
- D3 Geo, TopoJSON, Natural Earth y U.S. Atlas
- Vitest y ESLint
- CSS responsive sin framework

## Modos de juego

- **Repaso de mapas:** localiza directamente sobre el mapa 194 países, regiones continentales o los 50 estados de Estados Unidos. Cada territorio aparece una vez; el resultado mide tiempo, errores y precisión y guarda récords independientes.
- **Banderas del mundo:** diez preguntas con dificultad fácil, media o difícil, distractores basados en similitud y récords independientes. El catálogo adicional incorpora 15 países en nivel medio y 55 banderas poco conocidas en nivel difícil.
- **Adivina el país:** identifica un país por su contexto regional o únicamente por su silueta.
- **Street View:** cinco panoramas de lugares conocidos de varias regiones del mundo. El jugador puede explorar la cobertura disponible y marca una única respuesta libre en el mapa.

## Requisitos e instalación

Necesitas Node.js 20.19 o superior. El proyecto usa pnpm mediante Corepack:

```bash
corepack enable
corepack pnpm install
```

Si `corepack enable` requiere permisos de administrador en Windows, puedes ejecutar directamente los comandos con `corepack pnpm` sin activarlo globalmente.

## Configurar Google Street View

El resto de modos funciona sin clave. Para activar Street View:

1. Crea o selecciona un proyecto en [Google Cloud Console](https://console.cloud.google.com/).
2. Activa la facturación y habilita **Maps JavaScript API**.
3. Crea una clave en **APIs y servicios → Credenciales**.
4. En las restricciones de aplicación, selecciona **Sitios web** y añade, como mínimo, `http://localhost:5173/*`. Añade también el dominio real de producción.
5. En las restricciones de API, permite únicamente **Maps JavaScript API**.
6. Copia `.env.example` como `.env.local` y añade la clave:

```dotenv
VITE_GOOGLE_MAPS_API_KEY=tu_clave_de_google_maps
```

Reinicia Vite después de modificar variables de entorno. `.env.local` no se incluye en Git.

### Validar las ubicaciones

Con el servidor de desarrollo abierto y la clave configurada, visita:

```text
http://localhost:5173/debug/street-view-locations
```

La herramienta comprueba el catálogo curado mediante `StreetViewService`, muestra el identificador y la coordenada real del panorama, calcula cuánto se desplazó la búsqueda y permite revisar visualmente cada vista. La ruta solo existe en desarrollo.

Antes de mostrar una ronda, el juego vuelve a validar su candidato con un radio de 100 metros. Si Google devuelve `ZERO_RESULTS` o datos incompletos, esa ubicación se descarta y se prueba la siguiente. La puntuación siempre usa la coordenada real devuelta al iniciar la ronda y no cambia al girar el panorama.

## Uso

Arranca el servidor de desarrollo:

```bash
corepack pnpm dev
```

Vite mostrará la URL local en la terminal, habitualmente `http://localhost:5173`.

Comandos de calidad y producción:

```bash
corepack pnpm test
corepack pnpm lint
corepack pnpm build
corepack pnpm preview
```

## Estructura

```text
src/
  components/       Pantallas, juegos, mapas y resultados reutilizables
  data/             Catálogos locales y geometrías GeoJSON/TopoJSON
  hooks/            Carga de Google Maps y ciclo de vida del panorama
  services/         Consulta y validación de Google Street View
  types/            Tipos compartidos de dominio
  utils/            Distancia, puntuación, selección y geometría
  App.tsx            Navegación y flujo principal
  styles.css         Sistema visual y diseño responsive
```

Las fronteras de países proceden del dataset público [Natural Earth](https://www.naturalearthdata.com/) a escala 1:50m, publicado como dominio público. El catálogo de práctica usa el conjunto habitual de Estados soberanos, pero excluye Tuvalu porque el GeoJSON local no contiene una geometría seleccionable. Las fronteras estatales proceden de [U.S. Atlas](https://github.com/topojson/us-atlas), basado en datos del U.S. Census Bureau y proyectado con Albers para conservar Alaska y Hawái. El criterio completo está documentado en `src/data/practiceGeography.source.md`.

Los récords de Repaso de mapas se guardan únicamente en el navegador bajo la clave versionada `pinpoint.practice.records.v1`. Cada región conserva su propia marca y se compara primero por menor número de errores y después por menor tiempo.

## Fórmula de puntuación de Street View

Cada ronda ofrece un máximo de 5.000 puntos:

```text
puntos = redondear(5000 × e^(-distanciaKm / 1000))
```

El descenso exponencial premia con casi 5.000 puntos las respuestas cercanas y reduce progresivamente las respuestas lejanas. La distancia se calcula con Haversine.

## Futuras mejoras

- Guardar un catálogo validado de identificadores de panorama por entorno.
- Partidas diarias y categorías por país o continente.
- Clasificación compartida entre jugadores.
- Modos de práctica para provincias y comunidades autónomas.
- Modo multijugador y enlaces para compartir resultados.
