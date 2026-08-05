import { useCallback, useEffect, useRef, useState } from 'react';
import { practiceCountries } from '../../data/practiceCountries';
import { usStates } from '../../data/usStates';
import type {
  PracticeContinent,
  PracticeEntity,
  PracticeGameConfig,
  PracticeGameState,
} from '../../types/practice';
import {
  answerPracticeQuestion,
  createPracticeGameState,
  formatPracticeTimer,
  getPracticeEntities,
  getPracticeScopeKey,
  getPracticeScopeLabel,
  startPracticeTimer,
  updatePracticeElapsed,
} from '../../utils/practiceGame';
import { savePracticeRecord } from '../../utils/practiceRecords';
import type { PracticeRecordSaveResult } from '../../utils/practiceRecords';
import { PracticeContinentPicker } from './PracticeContinentPicker';
import { PracticeEndScreen } from './PracticeEndScreen';
import { PracticeFeedback } from './PracticeFeedback';
import { PracticeGameHeader } from './PracticeGameHeader';
import { PracticeModePicker } from './PracticeModePicker';
import { PracticeStartSummary } from './PracticeStartSummary';
import { PracticeUsMap } from './PracticeUsMap';
import { PracticeWorldMap } from './PracticeWorldMap';

interface GeographyPracticeGameProps {
  onBackToMenu: () => void;
}

type PracticeStage = 'mode' | 'continent' | 'summary' | 'playing' | 'result';
type FeedbackTone = 'neutral' | 'correct' | 'incorrect';

const CORRECT_FEEDBACK_DELAY = 600;
const WRONG_FLASH_DELAY = 380;
const ANSWER_LOCK_DELAY = 170;

function findSelectableEntity(config: PracticeGameConfig, entityId: string): PracticeEntity | undefined {
  const source = config.scope === 'us-states' ? usStates : practiceCountries;
  return source.find((entity) => entity.id === entityId);
}

export function GeographyPracticeGame({ onBackToMenu }: GeographyPracticeGameProps) {
  const [stage, setStage] = useState<PracticeStage>('mode');
  const [selectedConfig, setSelectedConfig] = useState<PracticeGameConfig | null>(null);
  const [gameState, setGameState] = useState<PracticeGameState | null>(null);
  const [visibleEntity, setVisibleEntity] = useState<PracticeEntity | null>(null);
  const [visibleIndex, setVisibleIndex] = useState(0);
  const [feedback, setFeedback] = useState('Pulsa directamente sobre el territorio correcto.');
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('neutral');
  const [correctFlashId, setCorrectFlashId] = useState<string | null>(null);
  const [wrongFlashId, setWrongFlashId] = useState<string | null>(null);
  const [recordResult, setRecordResult] = useState<PracticeRecordSaveResult | null>(null);
  const transitionTimeoutRef = useRef<number | null>(null);
  const wrongTimeoutRef = useRef<number | null>(null);
  const answerLockedUntilRef = useRef(0);
  const timerStartedAt = gameState?.startedAt;
  const gameFinished = gameState?.finished ?? false;

  const clearFeedbackTimeouts = useCallback(() => {
    if (transitionTimeoutRef.current !== null) window.clearTimeout(transitionTimeoutRef.current);
    if (wrongTimeoutRef.current !== null) window.clearTimeout(wrongTimeoutRef.current);
    transitionTimeoutRef.current = null;
    wrongTimeoutRef.current = null;
  }, []);

  useEffect(() => clearFeedbackTimeouts, [clearFeedbackTimeouts]);

  useEffect(() => {
    if (stage !== 'playing' || timerStartedAt === null || timerStartedAt === undefined || gameFinished) return;
    const intervalId = window.setInterval(() => {
      setGameState((current) => current ? updatePracticeElapsed(current, performance.now()) : current);
    }, 100);
    return () => window.clearInterval(intervalId);
  }, [gameFinished, stage, timerStartedAt]);

  const handleMapReady = useCallback(() => {
    setGameState((current) => current ? startPracticeTimer(current, performance.now()) : current);
  }, []);

  function resetTransientState() {
    clearFeedbackTimeouts();
    answerLockedUntilRef.current = 0;
    setFeedback('Pulsa directamente sobre el territorio correcto.');
    setFeedbackTone('neutral');
    setCorrectFlashId(null);
    setWrongFlashId(null);
    setRecordResult(null);
  }

  function chooseConfig(config: PracticeGameConfig) {
    setSelectedConfig(config);
    setStage('summary');
  }

  function chooseContinent(continent: PracticeContinent) {
    chooseConfig({ scope: 'continent', continent });
  }

  function beginGame() {
    if (!selectedConfig) return;
    resetTransientState();
    const initialState = createPracticeGameState(selectedConfig);
    setGameState(initialState);
    setVisibleEntity(initialState.entities[0] ?? null);
    setVisibleIndex(0);
    setStage('playing');
  }

  function leaveCurrentGame() {
    resetTransientState();
    setGameState(null);
    setVisibleEntity(null);
    setStage('mode');
  }

  function backFromSummary() {
    setStage(selectedConfig?.scope === 'continent' ? 'continent' : 'mode');
  }

  function handleEmptySelection() {
    if (Date.now() < answerLockedUntilRef.current) return;
    setFeedback('Pulsa sobre un país o estado.');
    setFeedbackTone('neutral');
  }

  function handleEntitySelection(entityId: string) {
    if (!gameState || gameState.finished || !visibleEntity) return;
    if (Date.now() < answerLockedUntilRef.current) return;

    const selectedEntity = findSelectableEntity(gameState.config, entityId);
    if (!selectedEntity) {
      handleEmptySelection();
      return;
    }

    const now = performance.now();
    const answer = answerPracticeQuestion(gameState, entityId, now);
    if (answer.outcome === 'incorrect') {
      answerLockedUntilRef.current = Date.now() + ANSWER_LOCK_DELAY;
      setGameState(answer.state);
      setWrongFlashId(entityId);
      setFeedback(`No es ${selectedEntity.name}. Busca ${visibleEntity.name}.`);
      setFeedbackTone('incorrect');
      if (wrongTimeoutRef.current !== null) window.clearTimeout(wrongTimeoutRef.current);
      wrongTimeoutRef.current = window.setTimeout(() => setWrongFlashId(null), WRONG_FLASH_DELAY);
      return;
    }
    if (answer.outcome !== 'correct') return;

    answerLockedUntilRef.current = Date.now() + CORRECT_FEEDBACK_DELAY;
    setGameState(answer.state);
    setCorrectFlashId(entityId);
    setFeedback(`¡Correcto! ${visibleEntity.name}`);
    setFeedbackTone('correct');

    if (answer.state.finished) {
      const completedRecord = {
        scopeKey: getPracticeScopeKey(answer.state.config),
        entityCount: answer.state.entities.length,
        errors: answer.state.errorCount,
        elapsedMilliseconds: answer.state.elapsedMilliseconds,
        completedAt: new Date().toISOString(),
      };
      setRecordResult(savePracticeRecord(completedRecord));
      transitionTimeoutRef.current = window.setTimeout(() => setStage('result'), CORRECT_FEEDBACK_DELAY);
      return;
    }

    transitionTimeoutRef.current = window.setTimeout(() => {
      const nextEntity = answer.state.entities[answer.state.currentIndex] ?? null;
      setVisibleEntity(nextEntity);
      setVisibleIndex(answer.state.currentIndex);
      setCorrectFlashId(null);
      setFeedback(nextEntity ? `Ahora busca ${nextEntity.name}.` : 'Continúa con el mapa.');
      setFeedbackTone('neutral');
    }, CORRECT_FEEDBACK_DELAY);
  }

  function returnToMainMenu() {
    resetTransientState();
    onBackToMenu();
  }

  if (stage === 'mode') {
    return (
      <PracticeModePicker
        countryCount={practiceCountries.length}
        stateCount={usStates.length}
        onSelectContinents={() => setStage('continent')}
        onSelectWorld={() => chooseConfig({ scope: 'world' })}
        onSelectUsStates={() => chooseConfig({ scope: 'us-states' })}
        onBackToMenu={returnToMainMenu}
      />
    );
  }

  if (stage === 'continent') {
    return <PracticeContinentPicker onSelect={chooseContinent} onBack={() => setStage('mode')} />;
  }

  if (stage === 'summary' && selectedConfig) {
    return (
      <PracticeStartSummary
        config={selectedConfig}
        entityCount={getPracticeEntities(selectedConfig).length}
        onStart={beginGame}
        onBack={backFromSummary}
      />
    );
  }

  if (stage === 'result' && gameState && recordResult) {
    return (
      <PracticeEndScreen
        config={gameState.config}
        entityCount={gameState.entities.length}
        errors={gameState.errorCount}
        elapsedMilliseconds={gameState.elapsedMilliseconds}
        previousRecord={recordResult.previousRecord}
        isNewRecord={recordResult.isNewRecord}
        onRepeat={beginGame}
        onChooseRegion={leaveCurrentGame}
        onBackToMenu={returnToMainMenu}
      />
    );
  }

  if (!gameState || !visibleEntity) return null;

  return (
    <main className="practice-game-screen">
      <PracticeGameHeader
        label={getPracticeScopeLabel(gameState.config)}
        currentNumber={visibleIndex + 1}
        total={gameState.entities.length}
        errors={gameState.errorCount}
        elapsed={formatPracticeTimer(gameState.elapsedMilliseconds)}
        onBack={leaveCurrentGame}
      />
      <section className="practice-game-stage">
        <div className="practice-target" aria-live="polite" aria-atomic="true">
          <span>ENCUENTRA</span>
          <h1>{visibleEntity.name}</h1>
        </div>
        {gameState.config.scope === 'us-states' ? (
          <PracticeUsMap
            completedIds={gameState.completedIds}
            correctFlashId={correctFlashId}
            wrongFlashId={wrongFlashId}
            onSelectEntity={handleEntitySelection}
            onEmptySelection={handleEmptySelection}
            onReady={handleMapReady}
          />
        ) : (
          <PracticeWorldMap
            entities={gameState.entities}
            currentTargetId={visibleEntity.id}
            completedIds={gameState.completedIds}
            correctFlashId={correctFlashId}
            wrongFlashId={wrongFlashId}
            onSelectEntity={handleEntitySelection}
            onEmptySelection={handleEmptySelection}
            onReady={handleMapReady}
          />
        )}
        <PracticeFeedback message={feedback} tone={feedbackTone} />
      </section>
    </main>
  );
}
