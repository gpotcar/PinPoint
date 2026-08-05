interface ScoreBoardProps { round: number; totalRounds: number; score: number }

export function ScoreBoard({ round, totalRounds, score }: ScoreBoardProps) {
  return (
    <header className="scoreboard">
      <div className="brand">PIN<span>POINT</span></div>
      <div className="round-progress">
        <span>Ronda {round} de {totalRounds}</span>
        <div>{Array.from({ length: totalRounds }, (_, index) => <i key={index} className={index < round ? 'active' : ''} />)}</div>
      </div>
      <div className="scoreboard__score"><small>PUNTOS</small><strong>{score.toLocaleString('es-ES')}</strong></div>
    </header>
  );
}
