import { useEffect } from 'react';
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Coordinates, Location } from '../../types';

const guessIcon = L.divIcon({ className: 'map-pin map-pin--guess', html: '<span></span>', iconSize: [28, 38], iconAnchor: [14, 38] });
const answerIcon = L.divIcon({ className: 'map-pin map-pin--answer', html: '<span></span>', iconSize: [28, 38], iconAnchor: [14, 38] });

interface MapUpdaterProps {
  expanded: boolean;
  guess: Coordinates | null;
  answer?: Coordinates;
  candidateLocations: readonly Location[];
}

function MapUpdater({ expanded, guess, answer, candidateLocations }: MapUpdaterProps) {
  const map = useMap();

  useEffect(() => {
    window.setTimeout(() => map.invalidateSize(), 220);
  }, [expanded, map]);

  useEffect(() => {
    if (guess && answer) {
      map.fitBounds([[guess.latitude, guess.longitude], [answer.latitude, answer.longitude]], { padding: [55, 55] });
      return;
    }
    map.fitBounds(
      candidateLocations.map((location) => [location.latitude, location.longitude] as [number, number]),
      { padding: [28, 28] },
    );
  }, [guess, answer, candidateLocations, map]);

  return null;
}

interface GameMapProps {
  candidateLocations: readonly Location[];
  selectedCity: Location | null;
  selectedPosition: Coordinates | null;
  correctPosition?: Coordinates;
  confirmed: boolean;
  expanded: boolean;
  onSelectCity: (location: Location) => void;
  onToggle: () => void;
}

export function GameMap({
  candidateLocations,
  selectedCity,
  selectedPosition,
  correctPosition,
  confirmed,
  expanded,
  onSelectCity,
  onToggle,
}: GameMapProps) {
  const line = selectedPosition && correctPosition
    ? [[selectedPosition.latitude, selectedPosition.longitude], [correctPosition.latitude, correctPosition.longitude]] as [number, number][]
    : null;

  return (
    <section className={`game-map ${expanded ? 'game-map--expanded' : ''}`} aria-label="Mapa para elegir una ciudad">
      <button className="map-toggle" onClick={onToggle} aria-label={expanded ? 'Minimizar mapa' : 'Ampliar mapa'}>{expanded ? '↘' : '↗'}</button>
      <MapContainer center={[38.8, -5]} zoom={5} minZoom={2} className="leaflet-map" zoomControl>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapUpdater expanded={expanded} guess={selectedPosition} answer={correctPosition} candidateLocations={candidateLocations} />
        {!confirmed && candidateLocations.map((location) => (
          <CircleMarker
            key={location.id}
            center={[location.latitude, location.longitude]}
            radius={selectedCity?.id === location.id ? 9 : 6}
            pathOptions={{
              color: selectedCity?.id === location.id ? '#071512' : '#ffffff',
              fillColor: selectedCity?.id === location.id ? '#c7f36b' : '#173f34',
              fillOpacity: 1,
              weight: selectedCity?.id === location.id ? 3 : 2,
            }}
            eventHandlers={{ click: () => onSelectCity(location) }}
          >
            <Tooltip direction="top" offset={[0, -7]}>{location.name}</Tooltip>
          </CircleMarker>
        ))}
        {selectedPosition && <Marker position={[selectedPosition.latitude, selectedPosition.longitude]} icon={guessIcon} />}
        {correctPosition && <Marker position={[correctPosition.latitude, correctPosition.longitude]} icon={answerIcon} />}
        {line && <Polyline positions={line} pathOptions={{ color: '#f7c948', weight: 3, dashArray: '7 9' }} />}
      </MapContainer>
      {!confirmed && (
        <p className="map-instruction">
          {selectedCity ? `Ciudad elegida: ${selectedCity.name}. Pulsa otro punto para cambiarla` : 'Pulsa uno de los puntos para elegir una ciudad'}
        </p>
      )}
    </section>
  );
}
