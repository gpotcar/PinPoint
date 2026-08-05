import type { PracticeGameConfig } from '../../types/practice';
import { getPracticeScopeLabel } from '../../utils/practiceGame';

interface PracticeStartSummaryProps {
  config: PracticeGameConfig;
  entityCount: number;
  onStart: () => void;
  onBack: () => void;
}

export function PracticeStartSummary({ config, entityCount, onStart, onBack }: PracticeStartSummaryProps) {
  const unit = config.scope === 'us-states' ? 'estados' : 'países';
  return (
    <main className="practice-picker-screen">
      <header className="practice-picker-header">
        <button type="button" className="practice-back-button" onClick={onBack} aria-label="Volver a la selección">←</button>
        <span className="brand">PIN<span>POINT</span></span>
      </header>
      <section className="practice-start-summary">
        <p className="eyebrow">LISTO PARA PRACTICAR</p>
        <h1>{getPracticeScopeLabel(config)}</h1>
        <strong>{entityCount}</strong>
        <span>{unit} · cada territorio aparece exactamente una vez</span>
        <p>El cronómetro comenzará cuando el mapa y la primera pregunta estén preparados.</p>
        <button type="button" className="button button--primary button--large" onClick={onStart}>Comenzar repaso →</button>
      </section>
    </main>
  );
}
