import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent } from 'react';

export interface PracticeMapTransform {
  x: number;
  y: number;
  scale: number;
}

interface Point {
  x: number;
  y: number;
}

const MIN_SCALE = 1;
const MAX_SCALE = 8;
const DRAG_THRESHOLD = 8;

function distance(first: Point, second: Point): number {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function midpoint(first: Point, second: Point): Point {
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
}

export function usePracticeMapNavigation(width: number, height: number) {
  const [transform, setTransform] = useState<PracticeMapTransform>({ x: 0, y: 0, scale: 1 });
  const transformRef = useRef(transform);
  const pointersRef = useRef(new Map<number, Point>());
  const dragStartRef = useRef<{ point: Point; transform: PracticeMapTransform } | null>(null);
  const pinchStartRef = useRef<{
    distance: number;
    anchor: Point;
    transform: PracticeMapTransform;
  } | null>(null);
  const isDraggingRef = useRef(false);
  const suppressActivationUntilRef = useRef(0);

  const commitTransform = useCallback((candidate: PracticeMapTransform) => {
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, candidate.scale));
    const next = scale === 1
      ? { x: 0, y: 0, scale: 1 }
      : {
          x: Math.min(0, Math.max(width * (1 - scale), candidate.x)),
          y: Math.min(0, Math.max(height * (1 - scale), candidate.y)),
          scale,
        };
    transformRef.current = next;
    setTransform(next);
  }, [height, width]);

  const localPoint = useCallback((element: SVGSVGElement, clientX: number, clientY: number): Point => {
    const bounds = element.getBoundingClientRect();
    return {
      x: ((clientX - bounds.left) / Math.max(bounds.width, 1)) * width,
      y: ((clientY - bounds.top) / Math.max(bounds.height, 1)) * height,
    };
  }, [height, width]);

  const zoomAt = useCallback((point: Point, requestedScale: number) => {
    const current = transformRef.current;
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, requestedScale));
    const contentX = (point.x - current.x) / current.scale;
    const contentY = (point.y - current.y) / current.scale;
    commitTransform({
      x: point.x - contentX * scale,
      y: point.y - contentY * scale,
      scale,
    });
  }, [commitTransform]);

  const onWheel = useCallback((event: ReactWheelEvent<SVGSVGElement>) => {
    event.preventDefault();
    const point = localPoint(event.currentTarget, event.clientX, event.clientY);
    zoomAt(point, transformRef.current.scale * Math.exp(-event.deltaY * 0.0015));
    suppressActivationUntilRef.current = Date.now() + 160;
  }, [localPoint, zoomAt]);

  const onPointerDown = useCallback((event: ReactPointerEvent<SVGSVGElement>) => {
    const point = localPoint(event.currentTarget, event.clientX, event.clientY);
    pointersRef.current.set(event.pointerId, point);

    const pointers = [...pointersRef.current.values()];
    if (pointers.length === 1) {
      dragStartRef.current = { point, transform: transformRef.current };
      pinchStartRef.current = null;
      isDraggingRef.current = false;
    } else if (pointers.length === 2) {
      for (const pointerId of pointersRef.current.keys()) {
        try {
          event.currentTarget.setPointerCapture(pointerId);
        } catch {
          // El primer puntero puede haber terminado antes de iniciar el gesto.
        }
      }
      const center = midpoint(pointers[0], pointers[1]);
      const current = transformRef.current;
      pinchStartRef.current = {
        distance: Math.max(distance(pointers[0], pointers[1]), 1),
        anchor: {
          x: (center.x - current.x) / current.scale,
          y: (center.y - current.y) / current.scale,
        },
        transform: current,
      };
      dragStartRef.current = null;
      isDraggingRef.current = true;
    }
  }, [localPoint]);

  const onPointerMove = useCallback((event: ReactPointerEvent<SVGSVGElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    const point = localPoint(event.currentTarget, event.clientX, event.clientY);
    pointersRef.current.set(event.pointerId, point);
    const pointers = [...pointersRef.current.values()];

    if (pointers.length >= 2 && pinchStartRef.current) {
      const pinch = pinchStartRef.current;
      const center = midpoint(pointers[0], pointers[1]);
      const scale = pinch.transform.scale
        * (distance(pointers[0], pointers[1]) / pinch.distance);
      commitTransform({
        x: center.x - pinch.anchor.x * scale,
        y: center.y - pinch.anchor.y * scale,
        scale,
      });
      suppressActivationUntilRef.current = Date.now() + 220;
      return;
    }

    const dragStart = dragStartRef.current;
    if (!dragStart) return;
    const movement = distance(point, dragStart.point);
    if (transformRef.current.scale <= 1) return;
    if (!isDraggingRef.current && movement <= DRAG_THRESHOLD) return;

    isDraggingRef.current = true;
    suppressActivationUntilRef.current = Date.now() + 220;
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    commitTransform({
      ...dragStart.transform,
      x: dragStart.transform.x + point.x - dragStart.point.x,
      y: dragStart.transform.y + point.y - dragStart.point.y,
    });
  }, [commitTransform, localPoint]);

  const onPointerEnd = useCallback((event: ReactPointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(event.pointerId);
    const pointers = [...pointersRef.current.values()];
    pinchStartRef.current = null;
    dragStartRef.current = pointers.length === 1
      ? { point: pointers[0], transform: transformRef.current }
      : null;
    isDraggingRef.current = false;
  }, []);

  const zoomIn = useCallback(() => {
    zoomAt({ x: width / 2, y: height / 2 }, transformRef.current.scale * 1.45);
  }, [height, width, zoomAt]);

  const zoomOut = useCallback(() => {
    zoomAt({ x: width / 2, y: height / 2 }, transformRef.current.scale / 1.45);
  }, [height, width, zoomAt]);

  const reset = useCallback(() => commitTransform({ x: 0, y: 0, scale: 1 }), [commitTransform]);

  const shouldIgnoreActivation = useCallback(
    () => Date.now() < suppressActivationUntilRef.current,
    [],
  );

  return {
    transform,
    zoomIn,
    zoomOut,
    reset,
    shouldIgnoreActivation,
    svgHandlers: {
      onWheel,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
    },
  };
}
