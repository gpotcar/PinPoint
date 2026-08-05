# PinPoint España

Juego web de geolocalización inspirado en GeoGuessr y creado como proyecto de portfolio. En cada partida aparecen cinco imágenes de lugares de España: el jugador marca su estimación en el mapa y obtiene hasta 5.000 puntos según la distancia a la ubicación real.

## Tecnologías

- React 19 y TypeScript
- Vite
- Leaflet y React Leaflet
- OpenStreetMap
- Vitest y ESLint
- CSS responsive sin framework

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
  data/locations.ts Catálogo local de 20 ubicaciones españolas
  types/             Tipos compartidos
  utils/             Distancia, puntuación y selección aleatoria
  App.tsx            Estado y flujo de la partida
  styles.css         Sistema visual y adaptación responsive
```

La aplicación funciona completamente en el navegador. Las imágenes remotas son ejemplos públicos y están aisladas en `locations.ts`, por lo que se pueden sustituir por fotografías propias o por URLs de una API panorámica.

## Futuras mejoras

- Integración con una API de panoramas o un catálogo fotográfico propio.
- Dificultades, categorías por comunidades y partidas diarias.
- Persistencia de mejores puntuaciones y clasificación.
- Accesibilidad ampliada del mapa mediante búsqueda por teclado.
- Modo multijugador y enlaces para compartir resultados.
