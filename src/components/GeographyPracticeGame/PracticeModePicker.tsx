interface PracticeModePickerProps {
  countryCount: number;
  stateCount: number;
  onSelectContinents: () => void;
  onSelectWorld: () => void;
  onSelectUsStates: () => void;
  onBackToMenu: () => void;
}

export function PracticeModePicker({
  countryCount,
  stateCount,
  onSelectContinents,
  onSelectWorld,
  onSelectUsStates,
  onBackToMenu,
}: PracticeModePickerProps) {
  return (
    <main className="practice-picker-screen">
      <header className="practice-picker-header">
        <button type="button" className="practice-back-button" onClick={onBackToMenu} aria-label="Volver al menú">←</button>
        <span className="brand">PIN<span>POINT</span></span>
      </header>
      <section className="practice-picker-panel">
        <p className="eyebrow">MODO DE PRÁCTICA</p>
        <h1>Repaso de mapas</h1>
        <p className="practice-picker-lead">Elige qué quieres memorizar. Tendrás que pulsar cada territorio una vez.</p>
        <div className="practice-picker-grid">
          <button type="button" className="practice-picker-card" onClick={onSelectContinents}>
            <span aria-hidden="true">◫</span>
            <small>POR REGIÓN</small>
            <strong>Por continente</strong>
            <p>Practica Europa, Asia, África, América u Oceanía por separado.</p>
            <b>6 regiones <i>→</i></b>
          </button>
          <button type="button" className="practice-picker-card" onClick={onSelectWorld}>
            <span aria-hidden="true">◎</span>
            <small>DESAFÍO COMPLETO</small>
            <strong>Mundo completo</strong>
            <p>Localiza todos los Estados soberanos del catálogo sin repeticiones.</p>
            <b>{countryCount} países <i>→</i></b>
          </button>
          <button type="button" className="practice-picker-card" onClick={onSelectUsStates}>
            <span aria-hidden="true">⌖</span>
            <small>ESTADOS UNIDOS</small>
            <strong>Los 50 estados</strong>
            <p>Incluye Alaska y Hawái; no incluye Washington D. C. ni territorios.</p>
            <b>{stateCount} estados <i>→</i></b>
          </button>
        </div>
      </section>
    </main>
  );
}
