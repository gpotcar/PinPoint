import { useState } from 'react';
import { useStreetViewPanorama } from '../../hooks/useStreetViewPanorama';
import type { StreetViewRound } from '../../types/streetView';

interface StreetViewViewerProps {
  mapsLibrary: google.maps.StreetViewLibrary;
  round: StreetViewRound;
  navigationEnabled: boolean;
  onError: (message: string) => void;
}

export function StreetViewViewer({ mapsLibrary, round, navigationEnabled, onError }: StreetViewViewerProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const {
    renderState,
    navigationState,
    navigationMessage,
    resetToStart,
  } = useStreetViewPanorama(container, mapsLibrary, round, navigationEnabled, onError);

  return (
    <section className="street-viewer" aria-label="Panorama interactivo de Street View">
      <div className="street-viewer__canvas" ref={setContainer} />
      {renderState === 'loading' && (
        <div className="street-viewer__loading" aria-live="polite">
          <span aria-hidden="true" />
          <strong>Cargando panorama…</strong>
        </div>
      )}
      <div className="street-viewer__actions">
        <div className="street-viewer__navigation-status">
          <span>Explora el entorno para encontrar pistas</span>
          <span className="street-viewer__movement">Movimientos: {navigationState.movementCount}</span>
        </div>
        {navigationMessage && <p role="status">{navigationMessage}</p>}
        <button className="street-viewer__reset" type="button" onClick={resetToStart}>Volver al inicio</button>
        <button className="street-viewer__error-action" type="button" onClick={() => onError('La vista no se renderizó correctamente.')}>¿Vista negra? Cambiar ubicación</button>
      </div>
    </section>
  );
}
