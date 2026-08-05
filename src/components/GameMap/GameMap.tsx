import { useEffect } from 'react';
import { MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import type { Coordinates } from '../../types';

const guessIcon = L.divIcon({ className: 'map-pin map-pin--guess', html: '<span></span>', iconSize: [28, 38], iconAnchor: [14, 38] });
const answerIcon = L.divIcon({ className: 'map-pin map-pin--answer', html: '<span></span>', iconSize: [28, 38], iconAnchor: [14, 38] });

interface MapClickHandlerProps { disabled: boolean; onSelect: (position: Coordinates) => void }
function MapClickHandler({ disabled, onSelect }: MapClickHandlerProps) {
  useMapEvents({ click(event) { if (!disabled) onSelect({ latitude: event.latlng.lat, longitude: event.latlng.lng }); } });
  return null;
}

function MapUpdater({ expanded, guess, answer }: { expanded: boolean; guess: Coordinates | null; answer?: Coordinates }) {
  const map = useMap();
  useEffect(() => { window.setTimeout(() => map.invalidateSize(), 220); }, [expanded, map]);
  useEffect(() => {
    if (guess && answer) {
      map.fitBounds([[guess.latitude, guess.longitude], [answer.latitude, answer.longitude]], { padding: [55, 55] });
    }
  }, [guess, answer, map]);
  return null;
}

interface GameMapProps {
  selectedPosition: Coordinates | null;
  correctPosition?: Coordinates;
  confirmed: boolean;
  expanded: boolean;
  onSelect: (position: Coordinates) => void;
  onToggle: () => void;
}

export function GameMap({ selectedPosition, correctPosition, confirmed, expanded, onSelect, onToggle }: GameMapProps) {
  const line = selectedPosition && correctPosition
    ? [[selectedPosition.latitude, selectedPosition.longitude], [correctPosition.latitude, correctPosition.longitude]] as [number, number][]
    : null;

  return (
    <section className={`game-map ${expanded ? 'game-map--expanded' : ''}`} aria-label="Mapa para elegir ubicación">
      <button className="map-toggle" onClick={onToggle} aria-label={expanded ? 'Minimizar mapa' : 'Ampliar mapa'}>{expanded ? '↘' : '↗'}</button>
      <MapContainer center={[40.1, -3.7]} zoom={6} minZoom={2} className="leaflet-map" zoomControl>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapClickHandler disabled={confirmed} onSelect={onSelect} />
        <MapUpdater expanded={expanded} guess={selectedPosition} answer={correctPosition} />
        {selectedPosition && <Marker position={[selectedPosition.latitude, selectedPosition.longitude]} icon={guessIcon} />}
        {correctPosition && <Marker position={[correctPosition.latitude, correctPosition.longitude]} icon={answerIcon} />}
        {line && <Polyline positions={line} pathOptions={{ color: '#f7c948', weight: 3, dashArray: '7 9' }} />}
      </MapContainer>
      {!confirmed && <p className="map-instruction">{selectedPosition ? 'Pulsa en otro lugar para mover tu marcador' : 'Pulsa en el mapa para colocar tu marcador'}</p>}
    </section>
  );
}
