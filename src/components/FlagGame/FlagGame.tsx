import { useMemo, useState } from 'react';
import { flagCountries } from '../../data/flagCountries';
import type { Country, FlagDifficulty, FlagRoundResult } from '../../types';
import {
  calculateFlagScore,
  countryCodeToEmoji,
  createFlagQuestions,
  difficultyMultiplier,
} from '../../utils/flagQuestions';

const TOTAL_FLAG_ROUNDS = 10;
const BEST_SCORE_KEY = 'pinpoint.flagQuiz.bestScore';

const difficultyDetails: Record<FlagDifficulty, {
  label: string;
  description: string;
  optionHint: string;
}> = {
  easy: {
    label: 'Fácil',
    description: 'Países muy conocidos',
    optionHint: 'Opciones visualmente diferentes',
  },
  medium: {
    label: 'Medio',
    description: 'Países conocidos y menos obvios',
    optionHint: 'Una opción similar por pregunta',
  },
  hard: {
    label: 'Difícil',
    description: 'Países raros y banderas muy similares',
    optionHint: 'Incluye islas, microestados y países menos conocidos',
  },
};

const emptyBestScores: Record<FlagDifficulty, number> = { easy: 0, medium: 0, hard: 0 };

function readBestScores(): Record<FlagDifficulty, number> {
  if (typeof window === 'undefined') return { ...emptyBestScores };

  try {
    return (Object.keys(emptyBestScores) as FlagDifficulty[]).reduce<Record<FlagDifficulty, number>>(
      (scores, difficulty) => {
        const storedScore = Number(window.localStorage.getItem(`${BEST_SCORE_KEY}.${difficulty}`));
        scores[difficulty] = Number.isFinite(storedScore) ? storedScore : 0;
        return scores;
      },
      { ...emptyBestScores },
    );
  } catch {
    return { ...emptyBestScores };
  }
}

function saveBestScore(difficulty: FlagDifficulty, score: number): void {
  try {
    window.localStorage.setItem(`${BEST_SCORE_KEY}.${difficulty}`, String(score));
  } catch {
    // El juego sigue funcionando si el navegador bloquea el almacenamiento local.
  }
}

interface FlagGameProps { onBackToMenu: () => void }

export function FlagGame({ onBackToMenu }: FlagGameProps) {
  const [difficulty, setDifficulty] = useState<FlagDifficulty | null>(null);
  const [questions, setQuestions] = useState(() => [] as ReturnType<typeof createFlagQuestions>);
  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [results, setResults] = useState<FlagRoundResult[]>([]);
  const [flagError, setFlagError] = useState(false);
  const [finished, setFinished] = useState(false);
  const [bestScores, setBestScores] = useState(readBestScores);

  const correctAnswers = useMemo(
    () => results.filter((result) => result.isCorrect).length,
    [results],
  );
  const score = difficulty ? calculateFlagScore(correctAnswers, difficulty) : 0;

  function startQuiz(selectedDifficulty: FlagDifficulty) {
    setDifficulty(selectedDifficulty);
    setQuestions(createFlagQuestions(flagCountries, TOTAL_FLAG_ROUNDS, selectedDifficulty));
    setRoundIndex(0);
    setSelectedCountry(null);
    setResults([]);
    setFlagError(false);
    setFinished(false);
  }

  function answer(country: Country) {
    const question = questions[roundIndex];
    if (selectedCountry || !question) return;
    setSelectedCountry(country);
    setResults((previous) => [
      ...previous,
      { country: question.country, selectedCountry: country, isCorrect: country.code === question.country.code },
    ]);
  }

  function continueQuiz() {
    if (!difficulty) return;
    if (roundIndex === TOTAL_FLAG_ROUNDS - 1) {
      const nextBestScore = Math.max(bestScores[difficulty], score);
      if (nextBestScore !== bestScores[difficulty]) saveBestScore(difficulty, nextBestScore);
      setBestScores((previous) => ({ ...previous, [difficulty]: nextBestScore }));
      setFinished(true);
      return;
    }
    setRoundIndex((index) => index + 1);
    setSelectedCountry(null);
    setFlagError(false);
  }

  if (!difficulty) {
    return (
      <main className="flag-difficulty-screen">
        <header className="flag-difficulty-header">
          <button className="flag-back" onClick={onBackToMenu} aria-label="Volver al menú">←</button>
          <div className="brand">PIN<span>POINT</span></div>
        </header>
        <section className="difficulty-picker">
          <p className="eyebrow">Banderas del mundo</p>
          <h1>Elige tu dificultad</h1>
          <p className="difficulty-picker__lead">Las preguntas y sus respuestas cambian según reglas de reconocimiento y similitud visual.</p>
          <div className="difficulty-list">
            {(Object.keys(difficultyDetails) as FlagDifficulty[]).map((level) => {
              const details = difficultyDetails[level];
              return (
                <button className={`difficulty-card difficulty-card--${level}`} key={level} onClick={() => startQuiz(level)}>
                  <span className="difficulty-card__level">{details.label}</span>
                  <strong>{details.description}</strong>
                  <small>{details.optionHint}</small>
                  <div>
                    <span>×{difficultyMultiplier[level]}</span>
                    <span>Récord: {bestScores[level].toLocaleString('es-ES')}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    );
  }

  const details = difficultyDetails[difficulty];

  if (finished) {
    return (
      <main className="flag-end-screen">
        <section className="flag-end-card">
          <p className="eyebrow">Reto {details.label.toLowerCase()} completado</p>
          <h1>{correctAnswers >= 8 ? 'Maestría mundial' : correctAnswers >= 5 ? 'Buen ojo internacional' : 'Sigue explorando'}</h1>
          <span className={`flag-difficulty-badge flag-difficulty-badge--${difficulty}`}>{details.label} · ×{difficultyMultiplier[difficulty]}</span>
          <div className="flag-total-score"><strong>{correctAnswers}/{TOTAL_FLAG_ROUNDS}</strong><span>{score.toLocaleString('es-ES')} puntos</span></div>
          <p className="flag-best-score">Mejor puntuación en {details.label.toLowerCase()}: <strong>{bestScores[difficulty].toLocaleString('es-ES')}</strong></p>
          <div className="flag-result-grid">
            {results.map((result, index) => (
              <article className={result.isCorrect ? 'is-correct' : 'is-wrong'} key={`${result.country.code}-${index}`}>
                <span>{countryCodeToEmoji(result.country.code)}</span>
                <div><strong>{result.country.name}</strong><small>{result.isCorrect ? 'Respuesta correcta' : `Elegiste ${result.selectedCountry.name}`}</small></div>
                <b>{result.isCorrect ? '✓' : '×'}</b>
              </article>
            ))}
          </div>
          <div className="flag-end-actions">
            <button className="button button--ghost" onClick={onBackToMenu}>Menú</button>
            <button className="button button--ghost" onClick={() => setDifficulty(null)}>Cambiar dificultad</button>
            <button className="button button--primary" onClick={() => startQuiz(difficulty)}>Jugar otra vez ↻</button>
          </div>
        </section>
      </main>
    );
  }

  const question = questions[roundIndex];
  if (!question) return null;

  const isCorrect = selectedCountry?.code === question.country.code;
  const answerPoints = calculateFlagScore(1, difficulty);

  return (
    <main className="flag-game-screen">
      <header className="flag-header">
        <button className="flag-back" onClick={onBackToMenu} aria-label="Volver al menú">←</button>
        <div className="brand">PIN<span>POINT</span></div>
        <span className={`flag-difficulty-badge flag-difficulty-badge--${difficulty}`}>{details.label} · ×{difficultyMultiplier[difficulty]}</span>
        <div className="flag-progress"><span>Bandera {roundIndex + 1} de {TOTAL_FLAG_ROUNDS}</span><div><i style={{ width: `${((roundIndex + 1) / TOTAL_FLAG_ROUNDS) * 100}%` }} /></div></div>
        <div className="scoreboard__score"><small>PUNTOS</small><strong>{score.toLocaleString('es-ES')}</strong></div>
      </header>

      <section className="flag-quiz">
        <div className="flag-quiz__intro">
          <p className="eyebrow">Banderas del mundo</p>
          <h1>¿De qué país es esta bandera?</h1>
        </div>
        <div className="flag-display">
          <div className="flag-display__frame">
            {flagError
              ? <span className="flag-display__emoji" role="img" aria-label="Bandera misteriosa">{countryCodeToEmoji(question.country.code)}</span>
              : <img src={question.country.flagUrl} alt="Bandera misteriosa" onError={() => setFlagError(true)} />}
          </div>
        </div>
        <div className="flag-options">
          {question.options.map((country, index) => {
            const isAnswer = country.code === question.country.code;
            const isSelected = country.code === selectedCountry?.code;
            const stateClass = selectedCountry
              ? isAnswer ? 'is-correct' : isSelected ? 'is-wrong' : 'is-muted'
              : '';
            return (
              <button key={country.code} className={`flag-option ${stateClass}`} disabled={Boolean(selectedCountry)} onClick={() => answer(country)}>
                <span>{String.fromCharCode(65 + index)}</span>{country.name}<b aria-hidden="true">{selectedCountry && isAnswer ? '✓' : selectedCountry && isSelected ? '×' : ''}</b>
              </button>
            );
          })}
        </div>
        {selectedCountry && (
          <div className={`flag-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}`} role="status">
            <div><strong>{isCorrect ? '¡Correcto!' : 'No era esa'}</strong><span>{isCorrect ? `+${answerPoints.toLocaleString('es-ES')} puntos` : `La respuesta es ${question.country.name}`}</span></div>
            <button className="button button--primary" onClick={continueQuiz}>{roundIndex === TOTAL_FLAG_ROUNDS - 1 ? 'Ver resultados' : 'Siguiente bandera'} →</button>
          </div>
        )}
      </section>
    </main>
  );
}
