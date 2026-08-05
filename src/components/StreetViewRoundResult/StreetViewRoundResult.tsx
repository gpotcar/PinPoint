import type { StreetViewRoundResult as StreetViewRoundResultType } from '../../types/streetView';

interface StreetViewRoundResultProps {
  result: StreetViewRoundResultType;
  isLastRound: boolean;
  onContinue: () => void;
}

export function StreetViewRoundResult({ result, isLastRound, onContinue }: StreetViewRoundResultProps) {
  return (
    <aside className="street-round-result">
      <p className="eyebrow">Ubicación revelada</p>
      <h2>{result.round.location.internalName}</h2>
      <span>{result.round.location.city}, {result.round.location.country}</span>
      <div className="street-round-result__metrics">
        <div><small>DISTANCIA</small><strong>{result.distanceKm < 1 ? `${Math.round(result.distanceKm * 1000)} m` : `${result.distanceKm.toFixed(1)} km`}</strong></div>
        <div><small>PUNTOS</small><strong>{result.points.toLocaleString('es-ES')}</strong></div>
      </div>
      <button className="button button--primary" onClick={onContinue}>{isLastRound ? 'Ver resultados' : 'Siguiente ronda'} <span aria-hidden="true">→</span></button>
    </aside>
  );
}
