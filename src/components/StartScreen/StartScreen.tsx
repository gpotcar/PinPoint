interface StartScreenProps { onStart: () => void }

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <main className="start-screen">
      <div className="start-screen__glow" />
      <section className="start-card">
        <p className="eyebrow">Explora · Observa · Adivina</p>
        <h1>Pin<span>Point</span></h1>
        <p className="start-card__lead">¿Reconocerías España con una sola imagen?</p>
        <p className="start-card__description">Recorre cinco rincones, coloca tu marcador y suma hasta 25.000 puntos acercándote todo lo posible.</p>
        <button className="button button--primary button--large" onClick={onStart}>Jugar ahora <span aria-hidden="true">→</span></button>
        <div className="start-stats" aria-label="Resumen de la partida">
          <span><strong>5</strong> rondas</span><i />
          <span><strong>20</strong> destinos</span><i />
          <span><strong>25K</strong> puntos</span>
        </div>
      </section>
      <p className="start-screen__footer">Imágenes de demostración · Mapa de OpenStreetMap</p>
    </main>
  );
}
