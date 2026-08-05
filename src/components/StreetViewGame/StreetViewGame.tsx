import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { streetViewLocations } from '../../data/streetViewLocations';
import { useGoogleMaps } from '../../hooks/useGoogleMaps';
import {
  findAvailableStreetViewRound,
  resolveStreetViewLocation,
  StreetViewLookupError,
} from '../../services/streetViewService';
import type { Coordinates } from '../../types';
import type { StreetViewRound, StreetViewRoundResult as StreetViewResult } from '../../types/streetView';
import {
  canConfirmStreetViewGuess,
  createStreetViewRoundResult,
  selectBalancedStreetViewLocations,
} from '../../utils/streetViewGame';
import { GuessMap } from '../GuessMap/GuessMap';
import { StreetViewRoundResult } from '../StreetViewRoundResult/StreetViewRoundResult';
import { StreetViewViewer } from '../StreetViewViewer/StreetViewViewer';

const TOTAL_ROUNDS = 5;

interface StreetViewGameProps {
  onBackToMenu: () => void;
}

type GameStatus = 'waiting' | 'loading' | 'playing' | 'finished' | 'error';

export function StreetViewGame({ onBackToMenu }: StreetViewGameProps) {
  const { library: mapsLibrary, status: mapsStatus, error: mapsError } = useGoogleMaps();
  const sessionOrderRef = useRef(selectBalancedStreetViewLocations(
    streetViewLocations,
    streetViewLocations.length,
  ));
  const usedLocationIdsRef = useRef(new Set<string>());
  const rejectedLocationIdsRef = useRef(new Set<string>());
  const loadingRef = useRef(false);
  const activeRef = useRef(true);
  const [gameStatus, setGameStatus] = useState<GameStatus>('waiting');
  const [roundIndex, setRoundIndex] = useState(0);
  const [round, setRound] = useState<StreetViewRound | null>(null);
  const [guess, setGuess] = useState<Coordinates | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [results, setResults] = useState<StreetViewResult[]>([]);
  const [currentResult, setCurrentResult] = useState<StreetViewResult | null>(null);
  const [message, setMessage] = useState('');

  const totalScore = useMemo(
    () => results.reduce((total, result) => total + result.points, 0),
    [results],
  );

  useEffect(() => {
    activeRef.current = true;
    return () => { activeRef.current = false; };
  }, []);

  const loadRound = useCallback(async (nextRoundIndex: number) => {
    if (!mapsLibrary || loadingRef.current) return;
    loadingRef.current = true;
    setGameStatus('loading');
    setMessage('Buscando un panorama disponible…');
    setRound(null);
    try {
      const excludedIds = new Set([
        ...usedLocationIdsRef.current,
        ...rejectedLocationIdsRef.current,
      ]);
      const resolution = await findAvailableStreetViewRound(
        sessionOrderRef.current,
        excludedIds,
        (location) => resolveStreetViewLocation(location, mapsLibrary),
      );
      resolution.rejectedLocationIds.forEach((id) => rejectedLocationIdsRef.current.add(id));
      if (import.meta.env.DEV && resolution.rejectedLocationIds.length > 0) {
        console.warn('[Street View] Ubicaciones descartadas:', resolution.rejectedLocationIds);
      }
      usedLocationIdsRef.current.add(resolution.round.location.id);
      if (!activeRef.current) return;
      setRoundIndex(nextRoundIndex);
      setRound(resolution.round);
      setGuess(null);
      setConfirmed(false);
      setCurrentResult(null);
      setMapExpanded(false);
      setMessage('');
      setGameStatus('playing');
    } catch (error) {
      if (!activeRef.current) return;
      const lookupError = error instanceof StreetViewLookupError ? error : null;
      setMessage(lookupError?.message ?? 'No se pudo preparar la siguiente ronda.');
      setGameStatus('error');
    } finally {
      loadingRef.current = false;
    }
  }, [mapsLibrary]);

  useEffect(() => {
    if (mapsStatus === 'ready' && mapsLibrary && gameStatus === 'waiting') {
      void loadRound(0);
    }
  }, [gameStatus, loadRound, mapsLibrary, mapsStatus]);

  function selectGuess(coordinates: Coordinates) {
    if (confirmed) return;
    setGuess(coordinates);
    setMessage('');
  }

  function confirmGuess() {
    if (!round || !canConfirmStreetViewGuess(guess)) {
      setMessage('Coloca primero un marcador en el mapa.');
      return;
    }
    const result = createStreetViewRoundResult(round, guess);
    setResults((previous) => [...previous, result]);
    setCurrentResult(result);
    setConfirmed(true);
    setMapExpanded(true);
  }

  function continueGame() {
    if (roundIndex === TOTAL_ROUNDS - 1) {
      setGameStatus('finished');
      return;
    }
    void loadRound(roundIndex + 1);
  }

  function restartGame() {
    sessionOrderRef.current = selectBalancedStreetViewLocations(
      streetViewLocations,
      streetViewLocations.length,
    );
    usedLocationIdsRef.current.clear();
    rejectedLocationIdsRef.current.clear();
    setResults([]);
    setCurrentResult(null);
    setMessage('');
    setGameStatus('waiting');
    setRound(null);
  }

  function handlePanoramaError(errorMessage: string) {
    if (!round || confirmed) {
      setMessage(errorMessage);
      return;
    }
    rejectedLocationIdsRef.current.add(round.location.id);
    usedLocationIdsRef.current.delete(round.location.id);
    setMessage(`${errorMessage} Probando otra ubicación…`);
    void loadRound(roundIndex);
  }

  if (mapsStatus === 'missing-key' || mapsStatus === 'error') {
    return (
      <main className="street-setup-screen">
        <section>
          <p className="eyebrow">Street View necesita configuración</p>
          <h1>No se puede cargar Google Street View</h1>
          <p>{mapsError ?? 'Añade la clave de Google Maps para activar este modo.'}</p>
          <code>VITE_GOOGLE_MAPS_API_KEY=tu_clave</code>
          <button className="button button--primary" onClick={onBackToMenu}>Volver al menú</button>
        </section>
      </main>
    );
  }

  if (gameStatus === 'finished') {
    return (
      <main className="flag-end-screen street-end-screen">
        <section className="flag-end-card">
          <p className="eyebrow">Street View completado</p>
          <h1>Tu viaje termina aquí</h1>
          <div className="street-end-score"><strong>{totalScore.toLocaleString('es-ES')}</strong><span>de 25.000 puntos</span></div>
          <div className="street-result-list">
            {results.map((result, index) => (
              <article key={result.round.location.id}>
                <span>{index + 1}</span>
                <div><strong>{result.round.location.internalName}</strong><small>{result.round.location.city}, {result.round.location.country}</small></div>
                <small>{result.distanceKm < 1 ? `${Math.round(result.distanceKm * 1000)} m` : `${result.distanceKm.toFixed(1)} km`}</small>
                <b>{result.points.toLocaleString('es-ES')} pts</b>
              </article>
            ))}
          </div>
          <div className="flag-end-actions">
            <button className="button button--ghost" onClick={onBackToMenu}>Menú</button>
            <button className="button button--primary" onClick={restartGame}>Jugar otra vez ↻</button>
          </div>
        </section>
      </main>
    );
  }

  if (gameStatus === 'error') {
    return (
      <main className="street-setup-screen">
        <section>
          <p className="eyebrow">Street View no está disponible</p>
          <h1>No se pudo preparar la partida</h1>
          <p>{message}</p>
          <div className="flag-end-actions">
            <button className="button button--ghost" onClick={onBackToMenu}>Volver al menú</button>
            <button className="button button--primary" onClick={restartGame}>Reintentar</button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="street-game-screen">
      <header className="flag-header street-header">
        <button className="flag-back" onClick={onBackToMenu} aria-label="Volver al menú">←</button>
        <div className="brand">PIN<span>POINT</span></div>
        <span className="street-mode-badge">STREET VIEW</span>
        <div className="flag-progress"><span>Ronda {roundIndex + 1} de {TOTAL_ROUNDS}</span><div><i style={{ width: `${((roundIndex + 1) / TOTAL_ROUNDS) * 100}%` }} /></div></div>
        <div className="scoreboard__score"><small>PUNTOS</small><strong>{totalScore.toLocaleString('es-ES')}</strong></div>
      </header>
      <section className="street-stage">
        {round && mapsLibrary ? (
          <StreetViewViewer
            mapsLibrary={mapsLibrary}
            round={round}
            navigationEnabled={!confirmed}
            onError={handlePanoramaError}
          />
        ) : (
          <div className="street-loading"><span /><strong>Preparando panorama</strong><p>{message || 'Conectando con Google Street View…'}</p></div>
        )}
        {round && (
          <>
            <GuessMap
              selectedPosition={guess}
              correctPosition={confirmed ? { latitude: round.correctLatitude, longitude: round.correctLongitude } : null}
              confirmed={confirmed}
              expanded={mapExpanded}
              onSelect={selectGuess}
              onToggle={() => setMapExpanded((value) => !value)}
            />
            {!confirmed && (
              <div className="street-guess-action">
                {message && <p role="alert">{message}</p>}
                <button className="button button--primary" disabled={!guess} onClick={confirmGuess}>Confirmar respuesta <span aria-hidden="true">✓</span></button>
              </div>
            )}
            {currentResult && <StreetViewRoundResult result={currentResult} isLastRound={roundIndex === TOTAL_ROUNDS - 1} onContinue={continueGame} />}
          </>
        )}
      </section>
    </main>
  );
}
