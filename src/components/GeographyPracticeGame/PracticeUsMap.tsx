import { useEffect, useMemo } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import { createPracticeUsMap } from '../../utils/practiceGeometry';
import { PracticeMapControls } from './PracticeMapControls';
import { usePracticeMapNavigation } from './usePracticeMapNavigation';

interface PracticeUsMapProps {
  completedIds: readonly string[];
  correctFlashId: string | null;
  wrongFlashId: string | null;
  onSelectEntity: (entityId: string) => void;
  onEmptySelection: () => void;
  onReady: () => void;
}

export function PracticeUsMap({
  completedIds,
  correctFlashId,
  wrongFlashId,
  onSelectEntity,
  onEmptySelection,
  onReady,
}: PracticeUsMapProps) {
  const projectedMap = useMemo(() => createPracticeUsMap(), []);
  const completed = useMemo(() => new Set(completedIds), [completedIds]);
  const navigation = usePracticeMapNavigation(projectedMap.width, projectedMap.height);

  useEffect(() => {
    if (projectedMap.paths.length === 50) onReady();
  }, [onReady, projectedMap.paths.length]);

  function selectPath(event: MouseEvent<SVGPathElement>, entityId: string) {
    event.stopPropagation();
    if (!navigation.shouldIgnoreActivation()) {
      onSelectEntity(entityId);
      event.currentTarget.blur();
    }
  }

  function selectPathWithKeyboard(event: KeyboardEvent<SVGPathElement>, entityId: string) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onSelectEntity(entityId);
  }

  return (
    <div className="practice-map-shell practice-map-shell--us">
      <PracticeMapControls
        onZoomIn={navigation.zoomIn}
        onZoomOut={navigation.zoomOut}
        onReset={navigation.reset}
      />
      <span className="practice-map-zoom" aria-live="polite">
        {Math.round(navigation.transform.scale * 100)} %
      </span>
      <svg
        className="practice-map-svg"
        viewBox={`0 0 ${projectedMap.width} ${projectedMap.height}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label="Mapa interactivo de los 50 estados de Estados Unidos"
        onClick={() => {
          if (!navigation.shouldIgnoreActivation()) onEmptySelection();
        }}
        {...navigation.svgHandlers}
      >
        <rect className="practice-map-ocean" width={projectedMap.width} height={projectedMap.height} />
        <g transform={`translate(${navigation.transform.x} ${navigation.transform.y}) scale(${navigation.transform.scale})`}>
          {projectedMap.paths.map((entry) => (
            <path
              key={entry.entityId}
              id={`practice-state-${entry.entityId}`}
              className={[
                'practice-map-country',
                'practice-map-country--target-region',
                completed.has(entry.entityId) ? 'is-completed' : '',
                correctFlashId === entry.entityId ? 'is-correct' : '',
                wrongFlashId === entry.entityId ? 'is-wrong' : '',
              ].filter(Boolean).join(' ')}
              d={entry.path}
              data-entity-id={entry.entityId}
              aria-label={entry.name}
              role="button"
              tabIndex={0}
              fillRule="evenodd"
              vectorEffect="non-scaling-stroke"
              onClick={(event) => selectPath(event, entry.entityId)}
              onKeyDown={(event) => selectPathWithKeyboard(event, entry.entityId)}
            >
              <title>{entry.name}</title>
            </path>
          ))}
        </g>
      </svg>
      <p className="practice-map-help">Alaska y Hawái aparecen en recuadros · amplía para estados pequeños</p>
    </div>
  );
}
