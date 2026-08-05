import type { RoundScore } from '../../types';

interface EndScreenProps { results: RoundScore[]; onRestart: () => void }

export function EndScreen({ results, onRestart }: EndScreenProps) {
  const total = results.reduce((sum, result) => sum + result.points, 0);
  const max = results.length * 5000;
  const rating = total >= 20000 ? 'Explorador experto' : total >= 12000 ? 'Buen ojo viajero' : 'Aventura iniciada';

  return (
    <main className="end-screen">
      <section className="end-card">
        <p className="eyebrow">Partida completada</p>
        <h1>{rating}</h1>
        <div className="total-score"><strong>{total.toLocaleString('es-ES')}</strong><span>/ {max.toLocaleString('es-ES')} puntos</span></div>
        <div className="result-list">
          {results.map((result, index) => (
            <article key={result.location.id}>
              <span className="result-list__number">{index + 1}</span>
              <div><strong>{result.location.name}</strong><small>{result.location.region}</small></div>
              <span className={result.isCorrect ? 'result-correct' : 'result-wrong'}>{result.isCorrect ? 'Acertaste' : result.selectedLocation.name}</span>
              <b>{result.points.toLocaleString('es-ES')} pt</b>
            </article>
          ))}
        </div>
        <button className="button button--primary button--large" onClick={onRestart}>Jugar otra partida <span aria-hidden="true">↻</span></button>
      </section>
    </main>
  );
}
