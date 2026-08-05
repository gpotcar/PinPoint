interface PracticeGameHeaderProps {
  label: string;
  currentNumber: number;
  total: number;
  errors: number;
  elapsed: string;
  onBack: () => void;
}

export function PracticeGameHeader({
  label,
  currentNumber,
  total,
  errors,
  elapsed,
  onBack,
}: PracticeGameHeaderProps) {
  return (
    <header className="practice-game-header">
      <button type="button" className="practice-back-button" onClick={onBack} aria-label="Elegir otra región">←</button>
      <div className="practice-game-header__mode">
        <span className="brand">PIN<span>POINT</span></span>
        <small>{label}</small>
      </div>
      <dl className="practice-game-metrics">
        <div><dt>PROGRESO</dt><dd>{currentNumber} de {total}</dd></div>
        <div><dt>ERRORES</dt><dd>{errors}</dd></div>
        <div><dt>TIEMPO</dt><dd>{elapsed}</dd></div>
      </dl>
    </header>
  );
}
