interface PracticeMapControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

export function PracticeMapControls({ onZoomIn, onZoomOut, onReset }: PracticeMapControlsProps) {
  return (
    <div className="practice-map-controls" aria-label="Controles del mapa">
      <button type="button" onClick={onZoomIn} aria-label="Acercar mapa">+</button>
      <button type="button" onClick={onZoomOut} aria-label="Alejar mapa">−</button>
      <button type="button" onClick={onReset}>Restablecer</button>
    </div>
  );
}
