import { useMemo, useState } from 'react';
import { streetViewLocations } from '../../data/streetViewLocations';
import { useGoogleMaps } from '../../hooks/useGoogleMaps';
import { validateStreetViewCatalog } from '../../services/streetViewService';
import type { StreetViewRound, StreetViewValidationResult } from '../../types/streetView';
import { StreetViewViewer } from '../StreetViewViewer/StreetViewViewer';

const DISABLED_STORAGE_KEY = 'pinpoint-street-view-debug-disabled';

function loadEnabledOverrides(): Record<string, boolean> {
  if (!import.meta.env.DEV) return {};
  try {
    const stored = window.localStorage.getItem(DISABLED_STORAGE_KEY);
    if (!stored) return {};
    const parsed: unknown = JSON.parse(stored);
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
      ? parsed as Record<string, boolean>
      : {};
  } catch {
    return {};
  }
}

function statusLabel(result: StreetViewValidationResult, disabled: boolean) {
  if (disabled) return 'Deshabilitada en desarrollo';
  if (result.status === 'found') return 'Panorama válido';
  if (result.status === 'missing') return 'Sin panorama';
  if (result.status === 'rejected') return 'Panorama rechazado';
  if (result.status === 'error') return 'Error';
  if (result.status === 'checking') return 'Comprobando';
  return 'Candidata sin validar';
}

export function StreetViewLocationDebug() {
  const { library, status, error } = useGoogleMaps();
  const [results, setResults] = useState<StreetViewValidationResult[]>(
    streetViewLocations.map((location) => ({ location, status: 'pending' })),
  );
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [previewRound, setPreviewRound] = useState<StreetViewRound | null>(null);
  const [previewResult, setPreviewResult] = useState<StreetViewValidationResult | null>(null);
  const [previewHeading, setPreviewHeading] = useState(0);
  const [previewPitch, setPreviewPitch] = useState(0);
  const [previewZoom, setPreviewZoom] = useState(1);
  const [query, setQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [continentFilter, setContinentFilter] = useState('');
  const [enabledOverrides, setEnabledOverrides] = useState(loadEnabledOverrides);
  const [copyMessage, setCopyMessage] = useState('');

  const countries = useMemo(() => (
    [...new Set(streetViewLocations.map(({ country }) => country))].sort((a, b) => a.localeCompare(b, 'es'))
  ), []);
  const continents = useMemo(() => (
    [...new Set(streetViewLocations.map(({ continent }) => continent))].sort((a, b) => a.localeCompare(b, 'es'))
  ), []);
  const filteredResults = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('es');
    return results.filter(({ location }) => (
      (!countryFilter || location.country === countryFilter)
      && (!continentFilter || location.continent === continentFilter)
      && (!normalizedQuery || `${location.internalName} ${location.city}`.toLocaleLowerCase('es').includes(normalizedQuery))
    ));
  }, [continentFilter, countryFilter, query, results]);

  function updateResult(result: StreetViewValidationResult) {
    setResults((previous) => previous.map((entry) => (
      entry.location.id === result.location.id ? result : entry
    )));
  }

  function locationIsEnabled(location: StreetViewValidationResult['location']) {
    return enabledOverrides[location.id] ?? location.enabled;
  }

  async function validateLocations(locations: readonly StreetViewValidationResult['location'][]) {
    if (!library || running || locations.length === 0) return;
    setRunning(true);
    setPreviewRound(null);
    setPreviewResult(null);
    try {
      await validateStreetViewCatalog(locations, library, (result) => {
        setCheckingId(result.status === 'checking' ? result.location.id : null);
        if (result.status !== 'checking') updateResult(result);
      });
    } finally {
      setCheckingId(null);
      setRunning(false);
    }
  }

  async function validateAll() {
    const enabledLocations = streetViewLocations.filter((location) => (
      locationIsEnabled(location)
    ));
    setResults(streetViewLocations.map((location) => ({ location, status: 'pending' })));
    await validateLocations(enabledLocations);
  }

  function toggleDevelopmentLocation(location: StreetViewValidationResult['location']) {
    setEnabledOverrides((previous) => {
      const next = { ...previous, [location.id]: !(previous[location.id] ?? location.enabled) };
      window.localStorage.setItem(DISABLED_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    if (previewRound?.location.id === location.id) {
      setPreviewRound(null);
      setPreviewResult(null);
    }
  }

  function openPreview(result: StreetViewValidationResult) {
    if (!result.round) return;
    setPreviewResult(result);
    setPreviewHeading(result.round.heading);
    setPreviewPitch(result.round.pitch);
    setPreviewZoom(result.round.zoom);
    setPreviewRound(result.round);
    setCopyMessage('');
  }

  function applyPreviewOrientation() {
    if (!previewResult?.round) return;
    setPreviewRound(Object.freeze({
      ...previewResult.round,
      heading: previewHeading,
      pitch: previewPitch,
      zoom: previewZoom,
    }));
  }

  async function copyCorrectedConfiguration() {
    if (!previewResult) return;
    const { location } = previewResult;
    const correctedLocation = {
      ...location,
      searchLatitude: previewResult.actualLatitude ?? location.searchLatitude,
      searchLongitude: previewResult.actualLongitude ?? location.searchLongitude,
      heading: previewHeading,
      pitch: previewPitch,
      zoom: previewZoom,
      enabled: locationIsEnabled(location),
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(correctedLocation, null, 2));
      setCopyMessage('Configuración copiada');
    } catch {
      setCopyMessage('No se pudo copiar automáticamente');
    }
  }

  const foundCount = results.filter((result) => result.status === 'found').length;
  const failedCount = results.filter((result) => (
    result.status === 'missing' || result.status === 'rejected' || result.status === 'error'
  )).length;
  const disabledCount = results.filter(({ location }) => !locationIsEnabled(location)).length;
  const candidateCount = results.filter((result) => (
    locationIsEnabled(result.location)
    && (result.status === 'pending' || result.status === 'checking')
  )).length;

  return (
    <main className="street-debug-screen">
      <header>
        <p className="eyebrow">Herramienta de desarrollo</p>
        <h1>Validación de Street View</h1>
        <p>Comprueba el panorama real que Google devuelve sin abrir visores simultáneos.</p>
        <div className="street-debug-summary">
          <span><strong>{streetViewLocations.length}</strong>Total</span>
          <span><strong>{foundCount}</strong>Válidas</span>
          <span><strong>{failedCount}</strong>Fallan</span>
          <span><strong>{candidateCount}</strong>Pendientes</span>
          <span><strong>{disabledCount}</strong>Deshabilitadas</span>
        </div>
        <div>
          <button className="button button--primary" disabled={status !== 'ready' || running} onClick={validateAll}>{running ? 'Validando…' : `Validar las ${streetViewLocations.length} ubicaciones`}</button>
          <span>Las consultas se realizan de una en una.</span>
        </div>
        {(status === 'missing-key' || status === 'error') && <p className="street-debug-error">{error}</p>}
      </header>

      <section className="street-debug-filters" aria-label="Filtros del catálogo">
        <label>Buscar<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre o ciudad" /></label>
        <label>País<select value={countryFilter} onChange={(event) => setCountryFilter(event.target.value)}><option value="">Todos</option>{countries.map((country) => <option key={country}>{country}</option>)}</select></label>
        <label>Continente<select value={continentFilter} onChange={(event) => setContinentFilter(event.target.value)}><option value="">Todos</option>{continents.map((continent) => <option key={continent}>{continent}</option>)}</select></label>
        <span>{filteredResults.length} resultados</span>
      </section>

      {previewRound && previewResult && library && (
        <section className="street-debug-preview">
          <div className="street-debug-preview__header">
            <div><strong>{previewRound.location.internalName}</strong><span>{previewRound.location.city}, {previewRound.location.country}</span></div>
            <div><span>Panorama {previewRound.panoramaId}</span><span>{previewRound.navigationLinkCount} conexiones navegables</span></div>
          </div>
          <StreetViewViewer mapsLibrary={library} round={previewRound} navigationEnabled={false} onError={() => undefined} />
          <div className="street-debug-preview__controls">
            <label>Heading<input type="number" min="0" max="359" value={previewHeading} onChange={(event) => setPreviewHeading(Number(event.target.value))} /></label>
            <label>Pitch<input type="number" min="-90" max="90" value={previewPitch} onChange={(event) => setPreviewPitch(Number(event.target.value))} /></label>
            <label>Zoom<input type="number" min="0" max="5" step="0.25" value={previewZoom} onChange={(event) => setPreviewZoom(Number(event.target.value))} /></label>
            <button className="button button--ghost" onClick={applyPreviewOrientation}>Aplicar vista</button>
            <button className="button button--ghost" onClick={copyCorrectedConfiguration}>Copiar configuración</button>
            <button className="button button--ghost" onClick={() => { setPreviewRound(null); setPreviewResult(null); }}>Cerrar vista</button>
            {copyMessage && <span role="status">{copyMessage}</span>}
          </div>
        </section>
      )}

      <section className="street-debug-table" aria-label="Resultados de validación">
        {filteredResults.map((result) => {
          const disabled = !locationIsEnabled(result.location);
          const visibleStatus = checkingId === result.location.id && running ? 'checking' : result.status;
          const failed = visibleStatus === 'missing' || visibleStatus === 'rejected' || visibleStatus === 'error';
          return (
            <article className={`is-${disabled ? 'disabled' : visibleStatus}`} key={result.location.id}>
              <span className="street-debug-status">{disabled ? '−' : visibleStatus === 'found' ? '✓' : failed ? '×' : visibleStatus === 'checking' ? '…' : '·'}</span>
              <div><strong>{result.location.internalName}</strong><small>{result.location.city}, {result.location.country} · {result.location.continent}</small></div>
              <div><small>ESTADO</small><strong>{statusLabel({ ...result, status: visibleStatus }, disabled)}</strong></div>
              <div><small>PANORAMA ID</small><code>{result.panoramaId ?? '—'}</code></div>
              <div><small>COORDENADAS REALES</small><span>{result.actualLatitude === undefined ? '—' : `${result.actualLatitude.toFixed(6)}, ${result.actualLongitude?.toFixed(6)}`}</span></div>
              <div><small>DISTANCIA</small><span>{result.searchDistanceKm === undefined ? '—' : `${Math.round(result.searchDistanceKm * 1_000)} m`}</span></div>
              <div><small>RADIO / MÁXIMO</small><span>{result.location.searchRadiusMeters} / {result.location.maxPanoramaDistanceMeters} m</span></div>
              <div><small>VISTA</small><span>{result.location.heading}° · {result.location.pitch}° · z{result.location.zoom}</span></div>
              <div><small>MOVIMIENTO</small><span>{result.navigationLinkCount === undefined ? '—' : `${result.navigationLinkCount} enlaces`}</span></div>
              <div className="street-debug-row-actions">
                {result.round
                  ? <button className="button button--ghost" onClick={() => openPreview(result)}>Vista previa</button>
                  : <button className="button button--ghost" disabled={running || disabled || !library} onClick={() => validateLocations([result.location])}>Validar</button>}
                <button className="button button--ghost" onClick={() => toggleDevelopmentLocation(result.location)}>{disabled ? 'Habilitar' : 'Deshabilitar'}</button>
              </div>
              {result.message && <span className="street-debug-message">{result.message}</span>}
            </article>
          );
        })}
      </section>
    </main>
  );
}
