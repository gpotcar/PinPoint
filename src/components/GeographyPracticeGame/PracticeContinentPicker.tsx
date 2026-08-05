import {
  getPracticeCountriesByContinent,
  practiceContinentLabels,
  practiceContinents,
} from '../../data/practiceCountries';
import type { PracticeContinent } from '../../types/practice';

interface PracticeContinentPickerProps {
  onSelect: (continent: PracticeContinent) => void;
  onBack: () => void;
}

export function PracticeContinentPicker({ onSelect, onBack }: PracticeContinentPickerProps) {
  return (
    <main className="practice-picker-screen">
      <header className="practice-picker-header">
        <button type="button" className="practice-back-button" onClick={onBack} aria-label="Volver a los modos">←</button>
        <span className="brand">PIN<span>POINT</span></span>
      </header>
      <section className="practice-picker-panel">
        <p className="eyebrow">POR CONTINENTE</p>
        <h1>Elige una región</h1>
        <p className="practice-picker-lead">América del Norte incluye también América Central y el Caribe.</p>
        <div className="practice-continent-grid">
          {practiceContinents.map((continent) => (
            <button type="button" key={continent} onClick={() => onSelect(continent)}>
              <strong>{practiceContinentLabels[continent]}</strong>
              <span>{getPracticeCountriesByContinent(continent).length} países</span>
              <i aria-hidden="true">→</i>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
