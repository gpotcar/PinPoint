import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import type { Coordinates } from '../../types';

const guessIcon = L.divIcon({ className: 'map-pin map-pin--guess', html: '<span></span>', iconSize: [28, 38], iconAnchor: [14, 38] });
const answerIcon = L.divIcon({ className: 'map-pin map-pin--answer', html: '<span></span>', iconSize: [28, 38], iconAnchor: [14, 38] });

interface MapControllerProps {
  expanded: boolean;
  guess: Coordinates | null;
  answer: Coordinates | null;
  confirmed: boolean;
  onSelect: (coordinates: Coordinates) => void;
}

function MapController({ expanded, guess, answer, confirmed, onSelect }: MapControllerProps) {
  const map = useMap();
  useMapEvents({
    click(event) {
      if (!confirmed) onSelect({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    },
  });

  useEffect(() => {
    window.setTimeout(() => map.invalidateSize(), 220);
  }, [expanded, map]);

  useEffect(() => {
    if (confirmed && guess && answer) {
      map.fitBounds(
        [[guess.latitude, guess.longitude], [answer.latitude, answer.longitude]],
        { padding: [55, 55], maxZoom: 13 },
      );
    }
  }, [answer, confirmed, guess, map]);

  return null;
}

interface GuessMapProps {
  selectedPosition: Coordinates | null;
  correctPosition: Coordinates | null;
  confirmed: boolean;
  expanded: boolean;
  onSelect: (coordinates: Coordinates) => void;
  onToggle: () => void;
}

export function GuessMap({
  selectedPosition,
  correctPosition,
  confirmed,
  expanded,
  onSelect,
  onToggle,
}: GuessMapProps) {
  const line = selectedPosition && correctPosition
    ? [[selectedPosition.latitude, selectedPosition.longitude], [correctPosition.latitude, correctPosition.longitude]] as [number, number][]
    : null;

  return (
    <section className={`street-guess-map ${expanded ? 'street-guess-map--expanded' : ''}`} aria-label="Mapa para marcar tu respuesta">
      <button className="map-toggle" onClick={onToggle} aria-label={expanded ? 'Minimizar mapa' : 'Ampliar mapa'}>{expanded ? '↘' : '↗'}</button>
      <MapContainer center={[42, 5]} zoom={3} minZoom={2} className="leaflet-map" zoomControl>
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapController expanded={expanded} guess={selectedPosition} answer={correctPosition} confirmed={confirmed} onSelect={onSelect} />
        {selectedPosition && <Marker position={[selectedPosition.latitude, selectedPosition.longitude]} icon={guessIcon} />}
        {correctPosition && <Marker position={[correctPosition.latitude, correctPosition.longitude]} icon={answerIcon} />}
        {line && <Polyline positions={line} pathOptions={{ color: '#f7c948', weight: 3, dashArray: '7 9' }} />}
      </MapContainer>
      {!confirmed && <p className="map-instruction">{selectedPosition ? 'Pulsa en otro lugar para mover tu marcador' : 'Pulsa en el mapa para colocar tu marcador'}</p>}
    </section>
  );
}
