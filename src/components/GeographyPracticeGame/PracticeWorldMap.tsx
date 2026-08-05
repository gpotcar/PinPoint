import { useEffect, useMemo } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import { createPracticeWorldMap } from '../../utils/practiceGeometry';
import type { PracticeEntity } from '../../types/practice';
import { PracticeMapControls } from './PracticeMapControls';
import { usePracticeMapNavigation } from './usePracticeMapNavigation';

interface PracticeWorldMapProps {
  entities: readonly PracticeEntity[];
  currentTargetId: string;
  completedIds: readonly string[];
  correctFlashId: string | null;
  wrongFlashId: string | null;
  onSelectEntity: (entityId: string) => void;
  onEmptySelection: () => void;
  onReady: () => void;
}

export function PracticeWorldMap({
  entities,
  currentTargetId,
  completedIds,
  correctFlashId,
  wrongFlashId,
  onSelectEntity,
  onEmptySelection,
  onReady,
}: PracticeWorldMapProps) {
  const projectedMap = useMemo(() => createPracticeWorldMap(entities), [entities]);
  const completed = useMemo(() => new Set(completedIds), [completedIds]);
  const navigation = usePracticeMapNavigation(projectedMap.width, projectedMap.height);

  useEffect(() => {
    if (projectedMap.paths.length > 0) onReady();
  }, [onReady, projectedMap.paths.length]);

  function selectPath(event: MouseEvent<SVGElement>, entityId: string) {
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

  function pathClass(entityId: string, isTarget: boolean): string {
    return [
      'practice-map-country',
      isTarget ? 'practice-map-country--target-region' : 'practice-map-country--context',
      completed.has(entityId) ? 'is-completed' : '',
      correctFlashId === entityId ? 'is-correct' : '',
      wrongFlashId === entityId ? 'is-wrong' : '',
    ].filter(Boolean).join(' ');
  }

  return (
    <div className="practice-map-shell">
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
        aria-label="Mapa interactivo de países"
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
              id={`practice-country-${entry.entityId}`}
              className={pathClass(entry.entityId, entry.isTarget)}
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
          {projectedMap.paths.map((entry) => (
            entry.entityId === currentTargetId && entry.hitRadius > 0
              ? (
                  <circle
                    key={`hit-${entry.entityId}`}
                    className="practice-map-hit-area"
                    cx={entry.center[0]}
                    cy={entry.center[1]}
                    r={entry.hitRadius / navigation.transform.scale}
                    aria-hidden="true"
                    onClick={(event) => selectPath(event, entry.entityId)}
                  />
                )
              : null
          ))}
        </g>
      </svg>
      <p className="practice-map-help">Rueda o pellizca para ampliar · arrastra para desplazarte</p>
    </div>
  );
}
