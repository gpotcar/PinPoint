import type { PracticeGameConfig, PracticeRecord } from '../../types/practice';
import { calculatePracticeAccuracy, formatPracticeTimer, getPracticeScopeLabel } from '../../utils/practiceGame';

interface PracticeEndScreenProps {
  config: PracticeGameConfig;
  entityCount: number;
  errors: number;
  elapsedMilliseconds: number;
  previousRecord: PracticeRecord | null;
  isNewRecord: boolean;
  onRepeat: () => void;
  onChooseRegion: () => void;
  onBackToMenu: () => void;
}

export function PracticeEndScreen({
  config,
  entityCount,
  errors,
  elapsedMilliseconds,
  previousRecord,
  isNewRecord,
  onRepeat,
  onChooseRegion,
  onBackToMenu,
}: PracticeEndScreenProps) {
  const entityLabel = config.scope === 'us-states' ? 'estados' : 'países';
  const accuracy = calculatePracticeAccuracy(entityCount, errors).toLocaleString('es-ES', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <main className="practice-result-screen" aria-live="polite">
      <section className="practice-result-card">
        <p className="eyebrow">MAPA COMPLETADO</p>
        <h1>{getPracticeScopeLabel(config)} completado</h1>
        {isNewRecord && <span className="practice-result-record">★ Nuevo récord</span>}
        <div className="practice-result-metrics">
          <div><small>CONTENIDO</small><strong>{entityCount}</strong><span>{entityLabel}</span></div>
          <div><small>TIEMPO</small><strong>{formatPracticeTimer(elapsedMilliseconds, true)}</strong></div>
          <div><small>ERRORES</small><strong>{errors}</strong></div>
          <div><small>PRECISIÓN</small><strong>{accuracy} %</strong></div>
        </div>
        <p className="practice-result-previous">
          {previousRecord
            ? `Marca anterior: ${previousRecord.errors} errores · ${formatPracticeTimer(previousRecord.elapsedMilliseconds, true)}`
            : 'Esta es tu primera marca completada en esta región.'}
        </p>
        <div className="practice-result-actions">
          <button type="button" className="button button--primary" onClick={onRepeat}>Repetir mapa</button>
          <button type="button" className="button practice-button-secondary" onClick={onChooseRegion}>Elegir otra región</button>
          <button type="button" className="button practice-button-ghost" onClick={onBackToMenu}>Menú principal</button>
        </div>
      </section>
    </main>
  );
}
