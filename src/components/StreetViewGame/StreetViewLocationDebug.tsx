import { useState } from 'react';
import { streetViewLocations } from '../../data/streetViewLocations';
import { useGoogleMaps } from '../../hooks/useGoogleMaps';
import { validateStreetViewCatalog } from '../../services/streetViewService';
import type { StreetViewRound, StreetViewValidationResult } from '../../types/streetView';
import { StreetViewViewer } from '../StreetViewViewer/StreetViewViewer';

export function StreetViewLocationDebug() {
  const { library, status, error } = useGoogleMaps();
  const [results, setResults] = useState<StreetViewValidationResult[]>(
    streetViewLocations.map((location) => ({ location, status: 'pending' })),
  );
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [previewRound, setPreviewRound] = useState<StreetViewRound | null>(null);

  async function validateAll() {
    if (!library || running) return;
    setRunning(true);
    setPreviewRound(null);
    setResults(streetViewLocations.map((location) => ({ location, status: 'pending' })));
    await validateStreetViewCatalog(streetViewLocations, library, (result) => {
      if (result.status === 'checking') {
        setCheckingId(result.location.id);
        return;
      }
      setCheckingId(null);
      setResults((previous) => previous.map((entry) => (
        entry.location.id === result.location.id ? result : entry
      )));
    });
    setCheckingId(null);
    setRunning(false);
  }

  const foundCount = results.filter((result) => result.status === 'found').length;
  const failedCount = results.filter((result) => result.status === 'missing' || result.status === 'error').length;

  return (
    <main className="street-debug-screen">
      <header>
        <p className="eyebrow">Herramienta de desarrollo</p>
        <h1>Validación de Street View</h1>
        <p>Comprueba el panorama real que Google devuelve para cada coordenada curada.</p>
        <div>
          <button className="button button--primary" disabled={status !== 'ready' || running} onClick={validateAll}>{running ? 'Validando…' : 'Validar las 25 ubicaciones'}</button>
          <span>{foundCount} encontradas · {failedCount} con error</span>
        </div>
        {(status === 'missing-key' || status === 'error') && <p className="street-debug-error">{error}</p>}
      </header>

      {previewRound && library && (
        <section className="street-debug-preview">
          <div><strong>{previewRound.location.internalName}</strong><span>{previewRound.location.city}, {previewRound.location.country}</span></div>
          <StreetViewViewer mapsLibrary={library} round={previewRound} onError={() => undefined} />
          <button className="button button--ghost" onClick={() => setPreviewRound(null)}>Cerrar vista</button>
        </section>
      )}

      <section className="street-debug-table" aria-label="Resultados de validación">
        {results.map((result) => {
          const visibleStatus = checkingId === result.location.id && running ? 'checking' : result.status;
          return (
            <article className={`is-${visibleStatus}`} key={result.location.id}>
              <span className="street-debug-status">{visibleStatus === 'found' ? '✓' : visibleStatus === 'missing' || visibleStatus === 'error' ? '×' : visibleStatus === 'checking' ? '…' : '·'}</span>
              <div><strong>{result.location.internalName}</strong><small>{result.location.city}, {result.location.country}</small></div>
              <div><small>ESTADO</small><strong>{visibleStatus === 'found' ? 'Panorama encontrado' : visibleStatus === 'missing' ? 'Sin panorama' : visibleStatus === 'error' ? 'Error' : visibleStatus === 'checking' ? 'Comprobando' : 'Pendiente'}</strong></div>
              <div><small>PANORAMA ID</small><code>{result.panoramaId ?? '—'}</code></div>
              <div><small>COORDENADAS REALES</small><span>{result.actualLatitude === undefined ? '—' : `${result.actualLatitude.toFixed(6)}, ${result.actualLongitude?.toFixed(6)}`}</span></div>
              <div><small>DISTANCIA DE BÚSQUEDA</small><span>{result.searchDistanceKm === undefined ? '—' : `${Math.round(result.searchDistanceKm * 1000)} m`}</span></div>
              {result.round ? <button className="button button--ghost" onClick={() => setPreviewRound(result.round ?? null)}>Revisar</button> : <span className="street-debug-message">{result.message}</span>}
            </article>
          );
        })}
      </section>
    </main>
  );
}
