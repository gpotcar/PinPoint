import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import { useEffect, useState } from 'react';

let configuredApiKey: string | null = null;
let streetViewLibraryPromise: Promise<google.maps.StreetViewLibrary> | null = null;

function loadStreetViewLibrary(apiKey: string): Promise<google.maps.StreetViewLibrary> {
  if (!streetViewLibraryPromise) {
    if (configuredApiKey && configuredApiKey !== apiKey) {
      return Promise.reject(new Error('La clave de Google Maps cambió durante la sesión. Recarga la página.'));
    }
    configuredApiKey = apiKey;
    setOptions({ key: apiKey, v: 'weekly', language: 'es', region: 'ES' });
    streetViewLibraryPromise = importLibrary('streetView');
  }
  return streetViewLibraryPromise;
}

interface GoogleMapsState {
  library: google.maps.StreetViewLibrary | null;
  status: 'missing-key' | 'loading' | 'ready' | 'error';
  error: string | null;
}

export function useGoogleMaps(): GoogleMapsState {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? '';
  const [state, setState] = useState<GoogleMapsState>(() => (
    apiKey
      ? { library: null, status: 'loading', error: null }
      : { library: null, status: 'missing-key', error: 'Falta VITE_GOOGLE_MAPS_API_KEY.' }
  ));

  useEffect(() => {
    if (!apiKey) return;
    let active = true;
    void loadStreetViewLibrary(apiKey)
      .then((library) => {
        if (active) setState({ library, status: 'ready', error: null });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'Google Maps no se pudo cargar.';
        setState({ library: null, status: 'error', error: message });
      });
    return () => { active = false; };
  }, [apiKey]);

  return state;
}
