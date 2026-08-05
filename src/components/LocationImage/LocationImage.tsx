import { useEffect, useState } from 'react';

interface LocationImageProps { imageUrl: string }

export function LocationImage({ imageUrl }: LocationImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setHasError(false);
    setIsLoaded(false);
  }, [imageUrl]);

  if (hasError) {
    return <div className="location-image location-image--error" role="alert"><span>La imagen no ha podido cargarse</span><small>Puedes seguir jugando con el mapa.</small></div>;
  }

  return (
    <div className={`location-image ${isLoaded ? 'is-loaded' : ''}`}>
      <div className="image-loader" aria-hidden="true" />
      <img className="location-image__backdrop" src={imageUrl} alt="" aria-hidden="true" />
      <img className="location-image__photo" src={imageUrl} alt="Monumento o vista emblemática de la ubicación misteriosa" onLoad={() => setIsLoaded(true)} onError={() => setHasError(true)} />
      <div className="location-image__shade" />
      <p className="location-image__hint"><span aria-hidden="true">◉</span> Observa las pistas. ¿Dónde estás?</p>
    </div>
  );
}
