import { useEffect, useRef } from 'react';
import type { StreetViewRound } from '../types/streetView';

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
): void {
  const errorHandlerRef = useRef(onError);
  errorHandlerRef.current = onError;

  useEffect(() => {
    if (!container || !mapsLibrary || !round) return;
    const panorama = new mapsLibrary.StreetViewPanorama(
      container,
      createStreetViewPanoramaOptions(round),
    );
    const statusListener = panorama.addListener('status_changed', () => {
      const status = panorama.getStatus();
      if (status && status !== mapsLibrary.StreetViewStatus.OK) {
        errorHandlerRef.current(`El panorama no se pudo mostrar (${status}).`);
      }
    });

    return () => {
      statusListener.remove();
      panorama.setVisible(false);
      google.maps.event.clearInstanceListeners(panorama);
      container.replaceChildren();
    };
  }, [container, mapsLibrary, round]);
}
