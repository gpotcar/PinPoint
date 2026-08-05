import { useState } from 'react';
import { useStreetViewPanorama } from '../../hooks/useStreetViewPanorama';
import type { StreetViewRound } from '../../types/streetView';

interface StreetViewViewerProps {
  mapsLibrary: google.maps.StreetViewLibrary;
  round: StreetViewRound;
  onError: (message: string) => void;
}

export function StreetViewViewer({ mapsLibrary, round, onError }: StreetViewViewerProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const renderState = useStreetViewPanorama(container, mapsLibrary, round, onError);

  return (
    <section className="street-viewer" aria-label="Panorama interactivo de Street View">
      <div className="street-viewer__canvas" ref={setContainer} />
      {renderState === 'loading' && (
        <div className="street-viewer__loading" aria-live="polite">
          <span aria-hidden="true" />
          <strong>Cargando panorama…</strong>
        </div>
      )}
      <div className="street-viewer__hint">
        <span><i aria-hidden="true">◎</i> Gira para buscar pistas · El desplazamiento está bloqueado</span>
        <button type="button" onClick={() => onError('La vista no se renderizó correctamente.')}>¿Vista negra? Cambiar ubicación</button>
      </div>
    </section>
  );
}
