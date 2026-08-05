import { useEffect, useState } from 'react';

interface LocationImageProps { imageUrl: string }

export function LocationImage({ imageUrl }: LocationImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => { setHasError(false); setIsLoaded(false); }, [imageUrl]);

  if (hasError) {
    return <div className="location-image location-image--error" role="alert"><span>La imagen no ha podido cargarse</span><small>Puedes seguir jugando con el mapa.</small></div>;
  }

  return (
    <div className={`location-image ${isLoaded ? 'is-loaded' : ''}`}>
      <div className="image-loader" aria-hidden="true" />
      <img src={imageUrl} alt="Ubicación misteriosa de esta ronda" onLoad={() => setIsLoaded(true)} onError={() => setHasError(true)} />
      <div className="location-image__shade" />
      <p className="location-image__hint"><span aria-hidden="true">◉</span> Observa las pistas. ¿Dónde estás?</p>
    </div>
  );
}
