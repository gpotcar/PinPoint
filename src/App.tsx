import { lazy, Suspense, useMemo, useState } from 'react';
import { EndScreen } from './components/EndScreen/EndScreen';
import { FlagGame } from './components/FlagGame/FlagGame';
import { GameMap } from './components/GameMap/GameMap';
import { LocationImage } from './components/LocationImage/LocationImage';
import { RoundResult } from './components/RoundResult/RoundResult';
import { ScoreBoard } from './components/ScoreBoard/ScoreBoard';
import { StartScreen } from './components/StartScreen/StartScreen';
import { locations } from './data/locations';
import type { Location, RoundScore } from './types';
import { scoreCityGuess } from './utils/cityGame';
import { selectRandomLocations } from './utils/locationSelection';

const TOTAL_ROUNDS = 5;
const CountryGame = lazy(() => import('./components/CountryGame/CountryGame').then((module) => ({ default: module.CountryGame })));
const SilhouetteGallery = lazy(() => import('./components/CountryGame/SilhouetteGallery').then((module) => ({ default: module.SilhouetteGallery })));
const StreetViewGame = lazy(() => import('./components/StreetViewGame/StreetViewGame').then((module) => ({ default: module.StreetViewGame })));
const StreetViewLocationDebug = lazy(() => import('./components/StreetViewGame/StreetViewLocationDebug').then((module) => ({ default: module.StreetViewLocationDebug })));
type GamePhase = 'start' | 'playing' | 'finished';
type GameMode = 'locations' | 'flags' | 'countries' | 'street-view' | null;

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('start');
  const [gameMode, setGameMode] = useState<GameMode>(null);
  const [gameLocations, setGameLocations] = useState<Location[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedCity, setSelectedCity] = useState<Location | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [results, setResults] = useState<RoundScore[]>([]);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');

  const totalScore = useMemo(() => results.reduce((sum, result) => sum + result.points, 0), [results]);
  const currentLocation = gameLocations[roundIndex];
  const currentResult = confirmed ? results[results.length - 1] : undefined;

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

  function startGame() {
    setGameLocations(selectRandomLocations(locations, TOTAL_ROUNDS));
    setRoundIndex(0); setSelectedCity(null); setConfirmed(false); setResults([]);
    setMapExpanded(false); setValidationMessage(''); setGameMode('locations'); setPhase('playing');
  }

  function returnToMenu() {
    setGameMode(null);
    setPhase('start');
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

  function selectCity(location: Location) {
    setSelectedCity(location); setValidationMessage('');
  }

  function confirmGuess() {
    if (!selectedCity || !currentLocation) {
      setValidationMessage('Selecciona primero una ciudad en el mapa.');
      return;
    }
    const isCorrect = selectedCity.id === currentLocation.id;
    setResults((previous) => [...previous, {
      location: currentLocation,
      selectedLocation: selectedCity,
      isCorrect,
      points: scoreCityGuess(selectedCity, currentLocation),
    }]);
    setConfirmed(true); setMapExpanded(true);
  }

  function continueGame() {
    if (roundIndex === TOTAL_ROUNDS - 1) { setPhase('finished'); return; }
    setRoundIndex((index) => index + 1); setSelectedCity(null); setConfirmed(false);
    setMapExpanded(false); setValidationMessage('');
  }

  if (phase === 'start') return <StartScreen onStartGeo={startGame} onStartFlags={startFlagGame} onStartCountries={startCountryGame} onStartStreetView={startStreetViewGame} />;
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
  if (phase === 'finished') return <EndScreen results={results} onRestart={startGame} />;
  if (!currentLocation) return null;

  const correctPosition = confirmed ? { latitude: currentLocation.latitude, longitude: currentLocation.longitude } : undefined;
  const selectedPosition = selectedCity ? { latitude: selectedCity.latitude, longitude: selectedCity.longitude } : null;

  return (
    <main className="game-screen">
      <ScoreBoard round={roundIndex + 1} totalRounds={TOTAL_ROUNDS} score={totalScore} />
      <LocationImage imageUrl={currentLocation.imageUrl} />
      <GameMap candidateLocations={locations} selectedCity={selectedCity} selectedPosition={selectedPosition} correctPosition={correctPosition} confirmed={confirmed} expanded={mapExpanded} onSelectCity={selectCity} onToggle={() => setMapExpanded((value) => !value)} />
      {!confirmed && (
        <div className="guess-action">
          {validationMessage && <p role="alert">{validationMessage}</p>}
          <button className="button button--primary" disabled={!selectedCity} onClick={confirmGuess}>Confirmar ciudad <span aria-hidden="true">✓</span></button>
        </div>
      )}
      {currentResult && <RoundResult result={currentResult} isLastRound={roundIndex === TOTAL_ROUNDS - 1} onContinue={continueGame} />}
    </main>
  );
}
