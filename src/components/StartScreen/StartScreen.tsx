interface StartScreenProps {
  onStartGeo: () => void;
  onStartFlags: () => void;
  onStartCountries: () => void;
  onStartStreetView: () => void;
}

export function StartScreen({ onStartGeo, onStartFlags, onStartCountries, onStartStreetView }: StartScreenProps) {
  return (
    <main className="start-screen">
      <div className="start-screen__glow" />
      <section className="start-card">
        <p className="eyebrow">Explora · Observa · Adivina</p>
        <h1>Pin<span>Point</span></h1>
        <p className="start-card__lead">Pon a prueba tu instinto geográfico</p>
        <p className="start-card__description">Elige un desafío: reconoce ciudades, banderas o países por su posición y su forma.</p>
        <div className="mode-grid">
          <button className="mode-card mode-card--geo" onClick={onStartGeo}>
            <span className="mode-card__icon" aria-hidden="true">⌖</span>
            <small>MODO CLÁSICO</small>
            <strong>Ubicaciones de España</strong>
            <p>Observa la fotografía y elige la ciudad correcta en el mapa.</p>
            <b>5 rondas <span>→</span></b>
          </button>
          <button className="mode-card mode-card--flags" onClick={onStartFlags}>
            <span className="mode-card__icon" aria-hidden="true">⚑</span>
            <small>NUEVO MODO</small>
            <strong>Banderas del mundo</strong>
            <p>Identifica cada bandera entre cuatro países.</p>
            <b>10 preguntas <span>→</span></b>
          </button>
          <button className="mode-card mode-card--countries" onClick={onStartCountries}>
            <span className="mode-card__icon" aria-hidden="true">◇</span>
            <small>DOS VARIANTES</small>
            <strong>Adivina el país</strong>
            <p>Reconoce un país por el mapa regional o únicamente por su silueta.</p>
            <b>10 preguntas <span>→</span></b>
          </button>
          <button className="mode-card mode-card--street" onClick={onStartStreetView}>
            <span className="mode-card__icon" aria-hidden="true">◎</span>
            <small>EXPLORACIÓN 360°</small>
            <strong>Street View</strong>
            <p>Gira el panorama, encuentra pistas y marca tu respuesta en el mapa.</p>
            <b>5 rondas <span>→</span></b>
          </button>
        </div>
      </section>
      <p className="start-screen__footer">Wikimedia Commons · Google Street View · OpenStreetMap</p>
    </main>
  );
}
