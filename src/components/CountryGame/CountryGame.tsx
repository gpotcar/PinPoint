import { useMemo, useState } from 'react';
import { countries } from '../../data/countries';
import type { Country, CountryGameMode, CountryQuestionState } from '../../types';
import {
  answerCountryQuestion,
  countryGamePoints,
  createCountryGameQuestions,
  createCountryQuestionState,
  type CountryGameQuestion,
} from '../../utils/countryGame';
import { CountryShape } from './CountryShape';

const TOTAL_COUNTRY_ROUNDS = 10;

interface CountryRoundResult {
  country: Country;
  attempts: number;
  points: number;
}

interface CountryGameProps {
  onBackToMenu: () => void;
}

const modeDetails: Record<CountryGameMode, { label: string; description: string; points: string }> = {
  map: {
    label: 'Modo mapa',
    description: 'Encuentra el país por su posición y sus vecinos.',
    points: `${countryGamePoints.mapCorrect.toLocaleString('es-ES')} puntos`,
  },
  silhouette: {
    label: 'Modo silueta',
    description: 'Reconoce el país únicamente por su forma.',
    points: `Hasta ${countryGamePoints.silhouetteFirstTry.toLocaleString('es-ES')} puntos`,
  },
};

export function CountryGame({ onBackToMenu }: CountryGameProps) {
  const [mode, setMode] = useState<CountryGameMode | null>(null);
  const [questions, setQuestions] = useState<CountryGameQuestion[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [questionState, setQuestionState] = useState<CountryQuestionState | null>(null);
  const [results, setResults] = useState<CountryRoundResult[]>([]);
  const [finished, setFinished] = useState(false);

  const score = useMemo(
    () => results.reduce((total, result) => total + result.points, 0),
    [results],
  );

  function startVariant(selectedMode: CountryGameMode) {
    const nextQuestions = createCountryGameQuestions(selectedMode, TOTAL_COUNTRY_ROUNDS, countries);
    setMode(selectedMode);
    setQuestions(nextQuestions);
    setRoundIndex(0);
    setQuestionState(createCountryQuestionState(nextQuestions[0].country, nextQuestions[0].options));
    setResults([]);
    setFinished(false);
  }

  function selectAnswer(countryCode: string) {
    if (!mode || !questionState) return;
    const nextState = answerCountryQuestion(questionState, countryCode, mode);
    if (nextState === questionState) return;

    setQuestionState(nextState);
    if (!questionState.answered && nextState.answered) {
      setResults((previous) => [...previous, {
        country: nextState.correctCountry,
        attempts: nextState.attempts,
        points: nextState.pointsEarned,
      }]);
    }
  }

  function continueGame() {
    if (roundIndex === TOTAL_COUNTRY_ROUNDS - 1) {
      setFinished(true);
      return;
    }

    const nextIndex = roundIndex + 1;
    const nextQuestion = questions[nextIndex];
    setRoundIndex(nextIndex);
    setQuestionState(createCountryQuestionState(nextQuestion.country, nextQuestion.options));
  }

  if (!mode) {
    return (
      <main className="country-mode-screen">
        <header className="flag-difficulty-header">
          <button className="flag-back" onClick={onBackToMenu} aria-label="Volver al menú">←</button>
          <div className="brand">PIN<span>POINT</span></div>
        </header>
        <section className="country-mode-picker">
          <p className="eyebrow">Adivina el país</p>
          <h1>¿Cómo quieres jugar?</h1>
          <p>Usa el contexto geográfico o enfréntate únicamente a la forma del país.</p>
          <div className="country-variant-list">
            <button className="country-variant-card country-variant-card--map" onClick={() => startVariant('map')}>
              <span aria-hidden="true">◎</span>
              <small>CONTEXTO REGIONAL</small>
              <strong>Modo mapa</strong>
              <p>{modeDetails.map.description}</p>
              <b>{modeDetails.map.points} <i>→</i></b>
            </button>
            <button className="country-variant-card country-variant-card--silhouette" onClick={() => startVariant('silhouette')}>
              <span aria-hidden="true">◆</span>
              <small>SOLO LA FORMA</small>
              <strong>Modo silueta</strong>
              <p>{modeDetails.silhouette.description} Dos intentos y una pista.</p>
              <b>{modeDetails.silhouette.points} <i>→</i></b>
            </button>
          </div>
        </section>
      </main>
    );
  }

  if (finished) {
    const correctAnswers = results.filter((result) => result.points > 0).length;
    return (
      <main className="flag-end-screen country-end-screen">
        <section className="flag-end-card">
          <p className="eyebrow">{modeDetails[mode].label} completado</p>
          <h1>{correctAnswers >= 8 ? 'Atlas dominado' : correctAnswers >= 5 ? 'Buen instinto geográfico' : 'El mundo aún guarda secretos'}</h1>
          <div className="country-end-score">
            <strong>{score.toLocaleString('es-ES')}</strong>
            <span>puntos · {correctAnswers}/{TOTAL_COUNTRY_ROUNDS} países</span>
          </div>
          <div className="country-result-list">
            {results.map((result, index) => (
              <article key={`${result.country.code}-${index}`}>
                <span>{index + 1}</span>
                <div><strong>{result.country.name}</strong><small>{result.attempts} {result.attempts === 1 ? 'intento' : 'intentos'}</small></div>
                <b className={result.points > 0 ? 'is-correct' : 'is-wrong'}>{result.points.toLocaleString('es-ES')} pts</b>
              </article>
            ))}
          </div>
          <div className="flag-end-actions">
            <button className="button button--ghost" onClick={onBackToMenu}>Menú</button>
            <button className="button button--ghost" onClick={() => setMode(null)}>Cambiar variante</button>
            <button className="button button--primary" onClick={() => startVariant(mode)}>Jugar otra vez ↻</button>
          </div>
        </section>
      </main>
    );
  }

  if (!questionState) return null;
  const currentMode = modeDetails[mode];
  const answeredCorrectly = questionState.answered
    && questionState.selectedCountryCode === questionState.correctCountry.code;

  return (
    <main className="country-game-screen">
      <header className="flag-header country-header">
        <button className="flag-back" onClick={onBackToMenu} aria-label="Volver al menú">←</button>
        <div className="brand">PIN<span>POINT</span></div>
        <span className={`country-mode-badge country-mode-badge--${mode}`}>{currentMode.label}</span>
        <div className="flag-progress"><span>País {roundIndex + 1} de {TOTAL_COUNTRY_ROUNDS}</span><div><i style={{ width: `${((roundIndex + 1) / TOTAL_COUNTRY_ROUNDS) * 100}%` }} /></div></div>
        <div className="scoreboard__score"><small>PUNTOS</small><strong>{score.toLocaleString('es-ES')}</strong></div>
      </header>

      <section className="country-quiz">
        <div className="country-quiz__intro">
          <p className="eyebrow">{currentMode.label}</p>
          <h1>{mode === 'map' ? '¿Qué país está destacado?' : '¿A qué país pertenece esta silueta?'}</h1>
        </div>

        <CountryShape country={questionState.correctCountry} mode={mode} />

        {questionState.hintVisible && !questionState.answered && (
          <div className="country-hint" role="status">
            <span aria-hidden="true">✦</span>
            <div><strong>Segunda oportunidad</strong><p>Pista: la capital de este país es {questionState.correctCountry.capital}.</p></div>
          </div>
        )}

        <div className="flag-options country-options">
          {questionState.options.map((country, index) => {
            const isCorrectOption = country.code === questionState.correctCountry.code;
            const isIncorrectAttempt = questionState.incorrectOptionCodes.includes(country.code);
            const stateClass = questionState.answered
              ? isCorrectOption ? 'is-correct' : isIncorrectAttempt ? 'is-wrong' : 'is-muted'
              : isIncorrectAttempt ? 'is-wrong' : '';
            return (
              <button
                className={`flag-option ${stateClass}`}
                disabled={questionState.answered || isIncorrectAttempt}
                key={country.code}
                onClick={() => selectAnswer(country.code)}
              >
                <span>{String.fromCharCode(65 + index)}</span>{country.name}
                <b aria-hidden="true">{questionState.answered && isCorrectOption ? '✓' : isIncorrectAttempt ? '×' : ''}</b>
              </button>
            );
          })}
        </div>

        {questionState.answered && (
          <div className={`flag-feedback country-feedback ${answeredCorrectly ? 'is-correct' : 'is-wrong'}`} role="status">
            <div>
              <strong>{answeredCorrectly ? '¡País identificado!' : `Era ${questionState.correctCountry.name}`}</strong>
              <span>{answeredCorrectly
                ? `+${questionState.pointsEarned.toLocaleString('es-ES')} puntos${questionState.hintVisible ? ' con pista' : ''}`
                : 'Esta ronda no suma puntos.'}</span>
            </div>
            <button className="button button--primary" onClick={continueGame}>{roundIndex === TOTAL_COUNTRY_ROUNDS - 1 ? 'Ver resultados' : 'Siguiente país'} →</button>
          </div>
        )}
      </section>
    </main>
  );
}
