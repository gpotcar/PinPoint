import { useMemo, useState } from 'react';
import { EndScreen } from './components/EndScreen/EndScreen';
import { GameMap } from './components/GameMap/GameMap';
import { LocationImage } from './components/LocationImage/LocationImage';
import { RoundResult } from './components/RoundResult/RoundResult';
import { ScoreBoard } from './components/ScoreBoard/ScoreBoard';
import { StartScreen } from './components/StartScreen/StartScreen';
import { locations } from './data/locations';
import type { Coordinates, Location, RoundScore } from './types';
import { calculateDistance } from './utils/distance';
import { selectRandomLocations } from './utils/locationSelection';
import { calculateScore } from './utils/scoring';

const TOTAL_ROUNDS = 5;
type GamePhase = 'start' | 'playing' | 'finished';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('start');
  const [gameLocations, setGameLocations] = useState<Location[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [guess, setGuess] = useState<Coordinates | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [results, setResults] = useState<RoundScore[]>([]);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');

  const totalScore = useMemo(() => results.reduce((sum, result) => sum + result.points, 0), [results]);
  const currentLocation = gameLocations[roundIndex];
  const currentResult = confirmed ? results[results.length - 1] : undefined;

  function startGame() {
    setGameLocations(selectRandomLocations(locations, TOTAL_ROUNDS));
    setRoundIndex(0); setGuess(null); setConfirmed(false); setResults([]);
    setMapExpanded(false); setValidationMessage(''); setPhase('playing');
  }

  function selectGuess(position: Coordinates) {
    setGuess(position); setValidationMessage('');
  }

  function confirmGuess() {
    if (!guess || !currentLocation) {
      setValidationMessage('Coloca primero un marcador en el mapa.');
      return;
    }
    const correct = { latitude: currentLocation.latitude, longitude: currentLocation.longitude };
    const distanceKm = calculateDistance(guess, correct);
    setResults((previous) => [...previous, { location: currentLocation, guess, distanceKm, points: calculateScore(distanceKm) }]);
    setConfirmed(true); setMapExpanded(true);
  }

  function continueGame() {
    if (roundIndex === TOTAL_ROUNDS - 1) { setPhase('finished'); return; }
    setRoundIndex((index) => index + 1); setGuess(null); setConfirmed(false);
    setMapExpanded(false); setValidationMessage('');
  }

  if (phase === 'start') return <StartScreen onStart={startGame} />;
  if (phase === 'finished') return <EndScreen results={results} onRestart={startGame} />;
  if (!currentLocation) return null;

  const correctPosition = confirmed ? { latitude: currentLocation.latitude, longitude: currentLocation.longitude } : undefined;

  return (
    <main className="game-screen">
      <ScoreBoard round={roundIndex + 1} totalRounds={TOTAL_ROUNDS} score={totalScore} />
      <LocationImage imageUrl={currentLocation.imageUrl} />
      <GameMap selectedPosition={guess} correctPosition={correctPosition} confirmed={confirmed} expanded={mapExpanded} onSelect={selectGuess} onToggle={() => setMapExpanded((value) => !value)} />
      {!confirmed && (
        <div className="guess-action">
          {validationMessage && <p role="alert">{validationMessage}</p>}
          <button className="button button--primary" disabled={!guess} onClick={confirmGuess}>Confirmar respuesta <span aria-hidden="true">✓</span></button>
        </div>
      )}
      {currentResult && <RoundResult result={currentResult} isLastRound={roundIndex === TOTAL_ROUNDS - 1} onContinue={continueGame} />}
    </main>
  );
}
