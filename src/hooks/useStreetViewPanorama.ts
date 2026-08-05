import { useEffect, useRef, useState } from 'react';
import type { StreetViewRound } from '../types/streetView';

export type StreetViewRenderState = 'loading' | 'ready';

const PANORAMA_LOAD_TIMEOUT_MS = 12_000;

export function createStreetViewPanoramaOptions(
  round: StreetViewRound,
): google.maps.StreetViewPanoramaOptions {
  return {
    pano: round.panoramaId,
    pov: { heading: round.heading, pitch: round.pitch },
    zoom: round.zoom,
    addressControl: false,
    fullscreenControl: false,
    motionTracking: false,
    motionTrackingControl: false,
    showRoadLabels: false,
    panControl: true,
    zoomControl: true,
    linksControl: false,
    clickToGo: false,
    visible: true,
  };
}

export function useStreetViewPanorama(
  container: HTMLDivElement | null,
  mapsLibrary: google.maps.StreetViewLibrary | null,
  round: StreetViewRound | null,
  onError: (message: string) => void,
): StreetViewRenderState {
  const errorHandlerRef = useRef(onError);
  const [readyPanoramaId, setReadyPanoramaId] = useState<string | null>(null);
  errorHandlerRef.current = onError;

  useEffect(() => {
    if (!container || !mapsLibrary || !round) return;
    const panoramaContainer = container;
    const streetViewLibrary = mapsLibrary;
    const currentRound = round;
    let active = true;
    let errorReported = false;
    let readyTimer: number | null = null;
    const resizeTimers: number[] = [];
    const panorama = new streetViewLibrary.StreetViewPanorama(
      panoramaContainer,
      createStreetViewPanoramaOptions(currentRound),
    );

    function reportError(message: string) {
      if (!active || errorReported) return;
      errorReported = true;
      errorHandlerRef.current(message);
    }

    function refreshViewport() {
      if (!active || panoramaContainer.clientWidth === 0 || panoramaContainer.clientHeight === 0) return;
      google.maps.event.trigger(panorama, 'resize');
    }

    // Street View puede inicializarse antes de que el navegador haya fijado el
    // tamaño final del panel. Varios reajustes suaves evitan un canvas negro.
    [0, 250, 1_000, 2_500].forEach((delay) => {
      resizeTimers.push(window.setTimeout(refreshViewport, delay));
    });

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(refreshViewport);
    resizeObserver?.observe(panoramaContainer);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') refreshViewport();
    };
    window.addEventListener('resize', refreshViewport);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const loadTimeout = window.setTimeout(() => {
      reportError('El panorama tardó demasiado en cargar. Probando otra ubicación…');
    }, PANORAMA_LOAD_TIMEOUT_MS);

    function handleStatusChange() {
      const status = panorama.getStatus();
      if (!status) return;
      if (status !== streetViewLibrary.StreetViewStatus.OK) {
        window.clearTimeout(loadTimeout);
        reportError(`El panorama no se pudo mostrar (${status}). Probando otra ubicación…`);
        return;
      }
      window.clearTimeout(loadTimeout);
      refreshViewport();
      if (readyTimer !== null) window.clearTimeout(readyTimer);
      readyTimer = window.setTimeout(() => {
        if (active) setReadyPanoramaId(currentRound.panoramaId);
      }, 350);
    }

    const statusListener = panorama.addListener('status_changed', handleStatusChange);
    resizeTimers.push(window.setTimeout(handleStatusChange, 0));

    return () => {
      active = false;
      window.clearTimeout(loadTimeout);
      if (readyTimer !== null) window.clearTimeout(readyTimer);
      resizeTimers.forEach((timer) => window.clearTimeout(timer));
      resizeObserver?.disconnect();
      window.removeEventListener('resize', refreshViewport);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      statusListener.remove();
      panorama.setVisible(false);
      google.maps.event.clearInstanceListeners(panorama);
      panoramaContainer.replaceChildren();
    };
  }, [container, mapsLibrary, round]);

  return round && readyPanoramaId === round.panoramaId ? 'ready' : 'loading';
}
