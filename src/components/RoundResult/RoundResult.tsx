import type { RoundScore } from '../../types';

interface RoundResultProps { result: RoundScore; isLastRound: boolean; onContinue: () => void }

export function RoundResult({ result, isLastRound, onContinue }: RoundResultProps) {
  return (
    <aside className="round-result">
      <div className="result-place"><span className="result-dot result-dot--answer" /><div><small>CIUDAD CORRECTA</small><strong>{result.location.name}</strong><span>{result.location.region}</span></div></div>
      <div className="result-metrics">
        <div><small>TU ELECCIÓN</small><strong className={result.isCorrect ? 'result-correct' : 'result-wrong'}>{result.selectedLocation.name}</strong></div>
        <div><small>PUNTOS</small><strong>{result.points.toLocaleString('es-ES')}</strong></div>
      </div>
      <a className="photo-credit" href={result.location.imageCreditUrl} target="_blank" rel="noreferrer">Foto: Wikimedia Commons ↗</a>
      <button className="button button--primary" onClick={onContinue}>{isLastRound ? 'Ver resultados' : 'Siguiente ronda'} <span aria-hidden="true">→</span></button>
    </aside>
  );
}
