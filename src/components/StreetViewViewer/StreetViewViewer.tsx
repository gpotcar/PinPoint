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
  useStreetViewPanorama(container, mapsLibrary, round, onError);

  return (
    <section className="street-viewer" aria-label="Panorama interactivo de Street View">
      <div className="street-viewer__canvas" ref={setContainer} />
      <div className="street-viewer__hint"><span aria-hidden="true">◎</span> Gira para buscar pistas · El desplazamiento está bloqueado</div>
    </section>
  );
}
