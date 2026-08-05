import { lazy, Suspense, useState } from 'react';
import { FlagGame } from './components/FlagGame/FlagGame';
import { StartScreen } from './components/StartScreen/StartScreen';

const CountryGame = lazy(() => import('./components/CountryGame/CountryGame').then((module) => ({ default: module.CountryGame })));
const SilhouetteGallery = lazy(() => import('./components/CountryGame/SilhouetteGallery').then((module) => ({ default: module.SilhouetteGallery })));
const StreetViewGame = lazy(() => import('./components/StreetViewGame/StreetViewGame').then((module) => ({ default: module.StreetViewGame })));
const StreetViewLocationDebug = lazy(() => import('./components/StreetViewGame/StreetViewLocationDebug').then((module) => ({ default: module.StreetViewLocationDebug })));
const GeographyPracticeGame = lazy(() =>
  import('./components/GeographyPracticeGame/GeographyPracticeGame').then(
    (module) => ({ default: module.GeographyPracticeGame }),
  ),
);

type GamePhase = 'start' | 'playing';
type GameMode = 'practice' | 'flags' | 'countries' | 'street-view' | null;

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('start');
  const [gameMode, setGameMode] = useState<GameMode>(null);

  if (import.meta.env.DEV && window.location.pathname === '/silhouettes') {
    return (
      <Suspense fallback={<main className="country-game-screen country-loading"><p>Cargando siluetas…</p></main>}>
        <SilhouetteGallery />
      </Suspense>
    );
  }

  if (import.meta.env.DEV && window.location.pathname === '/debug/street-view-locations') {
    return (
      <Suspense fallback={<main className="street-debug-screen street-loading"><p>Cargando validador…</p></main>}>
        <StreetViewLocationDebug />
      </Suspense>
    );
  }

  function returnToMenu() {
    setGameMode(null);
    setPhase('start');
  }

  function startPracticeGame() {
    setGameMode('practice');
    setPhase('playing');
  }

  function startFlagGame() {
    setGameMode('flags');
    setPhase('playing');
  }

  function startCountryGame() {
    setGameMode('countries');
    setPhase('playing');
  }

  function startStreetViewGame() {
    setGameMode('street-view');
    setPhase('playing');
  }

  if (phase === 'start') {
    return (
      <StartScreen
        onStartPractice={startPracticeGame}
        onStartFlags={startFlagGame}
        onStartCountries={startCountryGame}
        onStartStreetView={startStreetViewGame}
      />
    );
  }
  if (gameMode === 'practice') {
    return (
      <Suspense fallback={<main className="practice-loading"><p>Cargando mapa de práctica…</p></main>}>
        <GeographyPracticeGame onBackToMenu={returnToMenu} />
      </Suspense>
    );
  }
  if (gameMode === 'flags') return <FlagGame onBackToMenu={returnToMenu} />;
  if (gameMode === 'countries') {
    return (
      <Suspense fallback={<main className="country-game-screen country-loading"><p>Cargando mapa del mundo…</p></main>}>
        <CountryGame onBackToMenu={returnToMenu} />
      </Suspense>
    );
  }
  if (gameMode === 'street-view') {
    return (
      <Suspense fallback={<main className="street-setup-screen"><p>Cargando Street View…</p></main>}>
        <StreetViewGame onBackToMenu={returnToMenu} />
      </Suspense>
    );
  }
  return null;
}
