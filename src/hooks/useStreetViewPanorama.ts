import { useCallback, useEffect, useRef, useState } from 'react';
import type { StreetViewNavigationState, StreetViewRound } from '../types/streetView';

export type StreetViewRenderState = 'loading' | 'ready';

export interface UseStreetViewPanoramaResult {
  renderState: StreetViewRenderState;
  navigationState: StreetViewNavigationState;
  navigationMessage: string;
  resetToStart: () => void;
}

const PANORAMA_LOAD_TIMEOUT_MS = 12_000;
const RESET_GUARD_TIMEOUT_MS = 1_500;

export function createStreetViewPanoramaOptions(
  round: StreetViewRound,
  navigationEnabled = true,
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
    linksControl: navigationEnabled,
    clickToGo: navigationEnabled,
    scrollwheel: true,
    visible: true,
  };
}

export function createStreetViewNavigationState(round: StreetViewRound): StreetViewNavigationState {
  return {
    currentPanoramaId: round.panoramaId,
    currentLatitude: round.correctLatitude,
    currentLongitude: round.correctLongitude,
    movementCount: 0,
    hasMoved: false,
  };
}

export function updateStreetViewNavigationState(
  state: StreetViewNavigationState,
  panoramaId: string,
  latitude: number | null,
  longitude: number | null,
  countMovement: boolean,
): StreetViewNavigationState {
  const isDifferentPanorama = panoramaId !== state.currentPanoramaId;
  const movementIncrement = isDifferentPanorama && countMovement ? 1 : 0;
  return {
    currentPanoramaId: panoramaId,
    currentLatitude: latitude,
    currentLongitude: longitude,
    movementCount: state.movementCount + movementIncrement,
    hasMoved: state.hasMoved || movementIncrement > 0,
  };
}

export function setStreetViewNavigationEnabled(
  panorama: google.maps.StreetViewPanorama,
  navigationEnabled: boolean,
) {
  panorama.setOptions({
    linksControl: navigationEnabled,
    clickToGo: navigationEnabled,
  });
}

export function resetStreetViewPanorama(
  panorama: google.maps.StreetViewPanorama,
  round: StreetViewRound,
) {
  panorama.setPano(round.panoramaId);
  panorama.setPov({ heading: round.heading, pitch: round.pitch });
  panorama.setZoom(round.zoom);
}

export function removeStreetViewListeners(listeners: google.maps.MapsEventListener[]) {
  listeners.forEach((listener) => listener.remove());
}

export function useStreetViewPanorama(
  container: HTMLDivElement | null,
  mapsLibrary: google.maps.StreetViewLibrary,
  round: StreetViewRound,
  navigationEnabled: boolean,
  onError: (message: string) => void,
): UseStreetViewPanoramaResult {
  const errorHandlerRef = useRef(onError);
  const navigationEnabledRef = useRef(navigationEnabled);
  const roundRef = useRef(round);
  const panoramaRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const lastCountedPanoramaIdRef = useRef(round.panoramaId);
  const lastValidPanoramaIdRef = useRef(round.panoramaId);
  const lastValidLatitudeRef = useRef<number | null>(round.correctLatitude);
  const lastValidLongitudeRef = useRef<number | null>(round.correctLongitude);
  const isResettingRef = useRef(false);
  const isRestoringAfterErrorRef = useRef(false);
  const resetGuardTimerRef = useRef<number | null>(null);
  const [readyPanoramaId, setReadyPanoramaId] = useState<string | null>(null);
  const [navigationState, setNavigationState] = useState<StreetViewNavigationState>(
    () => createStreetViewNavigationState(round),
  );
  const [navigationMessage, setNavigationMessage] = useState('');

  errorHandlerRef.current = onError;
  navigationEnabledRef.current = navigationEnabled;
  roundRef.current = round;

  const releaseResetGuard = useCallback((delay = RESET_GUARD_TIMEOUT_MS) => {
    if (resetGuardTimerRef.current !== null) window.clearTimeout(resetGuardTimerRef.current);
    resetGuardTimerRef.current = window.setTimeout(() => {
      isResettingRef.current = false;
      isRestoringAfterErrorRef.current = false;
      resetGuardTimerRef.current = null;
    }, delay);
  }, []);

  const resetToStart = useCallback(() => {
    const panorama = panoramaRef.current;
    const currentRound = roundRef.current;
    if (!panorama) return;

    isResettingRef.current = true;
    isRestoringAfterErrorRef.current = false;
    lastCountedPanoramaIdRef.current = currentRound.panoramaId;
    lastValidPanoramaIdRef.current = currentRound.panoramaId;
    lastValidLatitudeRef.current = currentRound.correctLatitude;
    lastValidLongitudeRef.current = currentRound.correctLongitude;
    setNavigationMessage('');
    setNavigationState((state) => updateStreetViewNavigationState(
      state,
      currentRound.panoramaId,
      currentRound.correctLatitude,
      currentRound.correctLongitude,
      false,
    ));
    resetStreetViewPanorama(panorama, currentRound);
    releaseResetGuard();
  }, [releaseResetGuard]);

  useEffect(() => {
    const currentRound = round;
    setReadyPanoramaId(null);
    setNavigationState(createStreetViewNavigationState(currentRound));
    setNavigationMessage('');
    lastCountedPanoramaIdRef.current = currentRound.panoramaId;
    lastValidPanoramaIdRef.current = currentRound.panoramaId;
    lastValidLatitudeRef.current = currentRound.correctLatitude;
    lastValidLongitudeRef.current = currentRound.correctLongitude;
    isResettingRef.current = false;
    isRestoringAfterErrorRef.current = false;

    if (!container) return;

    const panoramaContainer = container;
    let active = true;
    let initialPanoramaReady = false;
    let initialErrorReported = false;
    let readyTimer: number | null = null;
    const resizeTimers: number[] = [];
    const panorama = new mapsLibrary.StreetViewPanorama(
      panoramaContainer,
      createStreetViewPanoramaOptions(currentRound, navigationEnabledRef.current),
    );
    panoramaRef.current = panorama;

    function reportInitialError(message: string) {
      if (!active || initialErrorReported) return;
      initialErrorReported = true;
      errorHandlerRef.current(message);
    }

    function refreshViewport() {
      if (!active || panoramaContainer.clientWidth === 0 || panoramaContainer.clientHeight === 0) return;
      google.maps.event.trigger(panorama, 'resize');
    }

    function getCurrentCoordinates() {
      const position = panorama.getPosition();
      return {
        latitude: position?.lat() ?? null,
        longitude: position?.lng() ?? null,
      };
    }

    function markCurrentPanoramaAsValid() {
      const panoramaId = panorama.getPano();
      if (!panoramaId) return;
      const { latitude, longitude } = getCurrentCoordinates();
      lastValidPanoramaIdRef.current = panoramaId;
      lastValidLatitudeRef.current = latitude;
      lastValidLongitudeRef.current = longitude;
    }

    function restoreLastValidPanorama() {
      if (!active || isRestoringAfterErrorRef.current) return;
      isRestoringAfterErrorRef.current = true;
      isResettingRef.current = true;
      setNavigationMessage('No se puede avanzar en esa dirección.');
      const fallbackPanoramaId = lastValidPanoramaIdRef.current;
      lastCountedPanoramaIdRef.current = fallbackPanoramaId;
      setNavigationState((state) => updateStreetViewNavigationState(
        state,
        fallbackPanoramaId,
        lastValidLatitudeRef.current,
        lastValidLongitudeRef.current,
        false,
      ));
      if (panorama.getPano() !== fallbackPanoramaId) panorama.setPano(fallbackPanoramaId);
      releaseResetGuard();
    }

    function handlePanoramaChange() {
      if (!active) return;
      const panoramaId = panorama.getPano();
      if (!panoramaId) return;
      const { latitude, longitude } = getCurrentCoordinates();
      const movementIsSuppressed = isResettingRef.current || isRestoringAfterErrorRef.current;
      const shouldCountMovement = !movementIsSuppressed
        && panoramaId !== lastCountedPanoramaIdRef.current;

      if (shouldCountMovement || movementIsSuppressed) {
        lastCountedPanoramaIdRef.current = panoramaId;
      }
      setNavigationState((state) => updateStreetViewNavigationState(
        state,
        panoramaId,
        latitude,
        longitude,
        shouldCountMovement,
      ));
      if (!movementIsSuppressed) setNavigationMessage('');
    }

    function handlePositionChange() {
      if (!active) return;
      const panoramaId = panorama.getPano();
      if (!panoramaId) return;
      const { latitude, longitude } = getCurrentCoordinates();
      setNavigationState((state) => updateStreetViewNavigationState(
        state,
        panoramaId,
        latitude,
        longitude,
        false,
      ));
    }

    const loadTimeout = window.setTimeout(() => {
      if (!initialPanoramaReady) {
        reportInitialError('El panorama tardó demasiado en cargar. Probando otra ubicación…');
      }
    }, PANORAMA_LOAD_TIMEOUT_MS);

    function handleStatusChange() {
      const status = panorama.getStatus();
      if (!status) return;
      if (status !== mapsLibrary.StreetViewStatus.OK) {
        if (!initialPanoramaReady) {
          window.clearTimeout(loadTimeout);
          reportInitialError(`El panorama no se pudo mostrar (${status}). Probando otra ubicación…`);
        } else {
          restoreLastValidPanorama();
        }
        return;
      }

      window.clearTimeout(loadTimeout);
      initialPanoramaReady = true;
      markCurrentPanoramaAsValid();
      refreshViewport();
      if (readyTimer !== null) window.clearTimeout(readyTimer);
      readyTimer = window.setTimeout(() => {
        if (active) setReadyPanoramaId(currentRound.panoramaId);
      }, 350);
      if (isRestoringAfterErrorRef.current) releaseResetGuard(0);
    }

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

    const listeners = [
      panorama.addListener('status_changed', handleStatusChange),
      panorama.addListener('pano_changed', handlePanoramaChange),
      panorama.addListener('position_changed', handlePositionChange),
    ];
    resizeTimers.push(window.setTimeout(handleStatusChange, 0));

    return () => {
      active = false;
      window.clearTimeout(loadTimeout);
      if (readyTimer !== null) window.clearTimeout(readyTimer);
      if (resetGuardTimerRef.current !== null) {
        window.clearTimeout(resetGuardTimerRef.current);
        resetGuardTimerRef.current = null;
      }
      resizeTimers.forEach((timer) => window.clearTimeout(timer));
      resizeObserver?.disconnect();
      window.removeEventListener('resize', refreshViewport);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      removeStreetViewListeners(listeners);
      panorama.setVisible(false);
      google.maps.event.clearInstanceListeners(panorama);
      if (panoramaRef.current === panorama) panoramaRef.current = null;
      panoramaContainer.replaceChildren();
    };
  }, [container, mapsLibrary, releaseResetGuard, round]);

  useEffect(() => {
    navigationEnabledRef.current = navigationEnabled;
    if (panoramaRef.current) {
      setStreetViewNavigationEnabled(panoramaRef.current, navigationEnabled);
    }
  }, [navigationEnabled]);

  return {
    renderState: readyPanoramaId === round.panoramaId ? 'ready' : 'loading',
    navigationState,
    navigationMessage,
    resetToStart,
  };
}
