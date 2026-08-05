# PinPoint España

Juego web de geografía inspirado en GeoGuessr y creado como proyecto de portfolio. Incluye retos de ciudades españolas, banderas y reconocimiento de países por su contexto geográfico o su silueta.

## Tecnologías

- React 19 y TypeScript
- Vite
- Leaflet y React Leaflet
- OpenStreetMap
- GeoJSON de Natural Earth y mapas SVG sin etiquetas
- Vitest y ESLint
- CSS responsive sin framework

## Modos de juego

- **Ubicaciones de España:** cinco rondas con monumentos reconocibles; el jugador elige una de las ciudades disponibles directamente en el mapa.
- **Banderas del mundo:** diez preguntas con dificultad fácil, media o difícil. Los distractores se generan según reconocimiento, región y similitud visual; cada nivel aplica su propio multiplicador y conserva un récord independiente en el navegador.
- **Adivina el país — mapa:** identifica el país resaltado dentro de un mapa regional sin nombres, ciudades ni capitales.
- **Adivina el país — silueta:** reconoce únicamente la forma del país. El primer fallo muestra la capital como pista y permite un segundo intento con puntuación reducida.

## Instalación

Necesitas Node.js 20.19 o superior.

```bash
npm install
```

## Uso

Arranca el servidor de desarrollo:

```bash
npm run dev
```

Vite mostrará la URL local en la terminal, habitualmente `http://localhost:5173`.

Comandos de calidad y producción:

```bash
npm test
npm run lint
npm run build
npm run preview
```

## Estructura

```text
src/
  components/       Componentes de pantalla, mapa y resultados
  data/             Catálogos locales y geometrías GeoJSON
  types/             Tipos compartidos
  utils/             Selección, puntuación, geometría y generación de opciones
  App.tsx            Estado y flujo de la partida
  styles.css         Sistema visual y adaptación responsive
```

La aplicación funciona completamente en el navegador. Las imágenes remotas son ejemplos públicos y están aisladas en `locations.ts`, por lo que se pueden sustituir por fotografías propias o por URLs de una API panorámica.

Las fronteras de países proceden del dataset público [Natural Earth](https://www.naturalearthdata.com/) a escala 1:110m, convertido a GeoJSON bajo licencia CC0. El archivo local conserva únicamente los países utilizados por PinPoint y no contiene etiquetas de ciudades.

## Futuras mejoras

- Integración con una API de panoramas o un catálogo fotográfico propio.
- Categorías por comunidades, continentes y partidas diarias.
- Clasificación compartida entre jugadores.
- Accesibilidad ampliada del mapa mediante búsqueda por teclado.
- Modo multijugador y enlaces para compartir resultados.
