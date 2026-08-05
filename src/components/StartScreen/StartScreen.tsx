import { useState } from 'react';
import type { CSSProperties } from 'react';
import flagsBackground from '../../images/banderas_back.png';
import logo from '../../images/logo.png';
import practiceBackground from '../../images/practica_back.png';
import countriesBackground from '../../images/siluetas_back.png';
import streetViewBackground from '../../images/sv_back.png';
import { readPracticeRecords } from '../../utils/practiceRecords';

interface ModeCardStyle extends CSSProperties {
  '--mode-card-image': string;
  '--mode-card-image-size': string;
  '--mode-card-accent': string;
  '--mode-card-accent-end': string;
  '--mode-card-accent-soft': string;
  '--mode-card-glow': string;
  '--mode-card-base': string;
}

const modeCardStyles: Record<string, ModeCardStyle> = {
  practice: {
    '--mode-card-image': `url("${practiceBackground}")`,
    '--mode-card-image-size': 'auto 118%',
    '--mode-card-accent': '#c7f36b',
    '--mode-card-accent-end': '#78d94d',
    '--mode-card-accent-soft': 'rgba(199,243,107,.13)',
    '--mode-card-glow': 'rgba(199,243,107,.12)',
    '--mode-card-base': '#0a2a22',
  },
  flags: {
    '--mode-card-image': `url("${flagsBackground}")`,
    '--mode-card-image-size': 'auto 118%',
    '--mode-card-accent': '#55eee1',
    '--mode-card-accent-end': '#31bde9',
    '--mode-card-accent-soft': 'rgba(85,238,225,.13)',
    '--mode-card-glow': 'rgba(85,238,225,.12)',
    '--mode-card-base': '#07282d',
  },
  countries: {
    '--mode-card-image': `url("${countriesBackground}")`,
    '--mode-card-image-size': 'auto 105%',
    '--mode-card-accent': '#dff05b',
    '--mode-card-accent-end': '#9fd23f',
    '--mode-card-accent-soft': 'rgba(223,240,91,.13)',
    '--mode-card-glow': 'rgba(223,240,91,.12)',
    '--mode-card-base': '#202b18',
  },
  streetView: {
    '--mode-card-image': `url("${streetViewBackground}")`,
    '--mode-card-image-size': 'auto 118%',
    '--mode-card-accent': '#55c7ff',
    '--mode-card-accent-end': '#397cf5',
    '--mode-card-accent-soft': 'rgba(85,199,255,.14)',
    '--mode-card-glow': 'rgba(85,199,255,.14)',
    '--mode-card-base': '#071f32',
  },
};

type HomePanel = 'how-to' | 'stats' | 'settings';

interface StartScreenProps {
  onStartPractice: () => void;
  onStartFlags: () => void;
  onStartCountries: () => void;
  onStartStreetView: () => void;
}

function readBestFlagScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    return Math.max(
      0,
      ...['easy', 'medium', 'hard'].map((difficulty) => (
        Number(window.localStorage.getItem(`pinpoint.flagQuiz.bestScore.${difficulty}`)) || 0
      )),
    );
  } catch {
    return 0;
  }
}

export function StartScreen({ onStartPractice, onStartFlags, onStartCountries, onStartStreetView }: StartScreenProps) {
  const [activePanel, setActivePanel] = useState<HomePanel | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [homeStats] = useState(() => ({
    flagBestScore: readBestFlagScore(),
    practiceRecords: Object.keys(readPracticeRecords()).length,
  }));

  function togglePanel(panel: HomePanel) {
    setActivePanel((current) => (current === panel ? null : panel));
  }

  return (
    <main className={`start-screen${reduceMotion ? ' is-reduced-motion' : ''}`}>
      <div className="start-screen__glow" />
      <nav className="home-nav" aria-label="Utilidades">
        <button type="button" className={activePanel === 'how-to' ? 'is-active' : ''} onClick={() => togglePanel('how-to')}>Cómo jugar</button>
        <button type="button" className={activePanel === 'stats' ? 'is-active' : ''} onClick={() => togglePanel('stats')}>Estadísticas</button>
        <button type="button" className={activePanel === 'settings' ? 'is-active' : ''} onClick={() => togglePanel('settings')}>Ajustes</button>
      </nav>

      {activePanel && (
        <aside className="home-panel" aria-live="polite">
          <button type="button" className="home-panel__close" aria-label="Cerrar" onClick={() => setActivePanel(null)}>×</button>
          {activePanel === 'how-to' && (
            <>
              <span className="eyebrow">Cómo jugar</span>
              <h2>Elige tu desafío</h2>
              <p>Cada modo pone a prueba una habilidad geográfica distinta: localizar, reconocer, deducir o explorar.</p>
              <ul>
                <li>Selecciona una tarjeta.</li>
                <li>Lee las pistas y responde.</li>
                <li>Supera tu mejor resultado.</li>
              </ul>
            </>
          )}
          {activePanel === 'stats' && (
            <>
              <span className="eyebrow">Estadísticas</span>
              <h2>Tus récords locales</h2>
              <div className="home-stats-grid">
                <div><strong>{homeStats.practiceRecords}</strong><span>récords de mapas</span></div>
                <div><strong>{homeStats.flagBestScore.toLocaleString('es-ES')}</strong><span>mejor puntuación en banderas</span></div>
              </div>
              <p>Los resultados se guardan únicamente en este navegador.</p>
            </>
          )}
          {activePanel === 'settings' && (
            <>
              <span className="eyebrow">Ajustes</span>
              <h2>Experiencia visual</h2>
              <button
                type="button"
                className="home-motion-toggle"
                role="switch"
                aria-checked={reduceMotion}
                onClick={() => setReduceMotion((current) => !current)}
              >
                <span>Reducir animaciones</span>
                <i aria-hidden="true" />
              </button>
            </>
          )}
        </aside>
      )}

      <section className="start-card">
        <h1 className="start-card__logo">
          <img src={logo} alt="PinPoint" />
        </h1>
        <p className="start-card__lead">El mundo, punto a punto</p>
        <div className="mode-grid" id="game-modes">
          <article className="mode-card mode-card--geo" style={modeCardStyles.practice}>
            <div className="mode-card__header">
              <span className="mode-card__icon" aria-hidden="true">⌖</span>
              <strong>Repaso de mapas</strong>
            </div>
            <p>Localiza países y estados directamente sobre el mapa.</p>
            <div className="mode-card__footer">
              <span className="mode-card__meta">6 regiones</span>
              <button type="button" className="mode-card__action" onClick={onStartPractice}>Elegir región <span aria-hidden="true">→</span></button>
            </div>
          </article>
          <article className="mode-card mode-card--flags" style={modeCardStyles.flags}>
            <div className="mode-card__header">
              <span className="mode-card__icon" aria-hidden="true">⚑</span>
              <strong>Banderas del mundo</strong>
            </div>
            <p>Identifica cada bandera entre cuatro países.</p>
            <div className="mode-card__footer">
              <span className="mode-card__meta">10 preguntas</span>
              <button type="button" className="mode-card__action" onClick={onStartFlags}>Jugar <span aria-hidden="true">→</span></button>
            </div>
          </article>
          <article className="mode-card mode-card--countries" style={modeCardStyles.countries}>
            <div className="mode-card__header">
              <span className="mode-card__icon" aria-hidden="true">◇</span>
              <strong>Adivina el país</strong>
            </div>
            <p>Reconoce un país por el mapa regional o únicamente por su silueta.</p>
            <div className="mode-card__footer">
              <span className="mode-card__meta">10 preguntas</span>
              <button type="button" className="mode-card__action" onClick={onStartCountries}>Jugar <span aria-hidden="true">→</span></button>
            </div>
          </article>
          <article className="mode-card mode-card--street" style={modeCardStyles.streetView}>
            <div className="mode-card__header">
              <span className="mode-card__icon" aria-hidden="true">◎</span>
              <strong>Street View</strong>
            </div>
            <p>Gira el panorama, encuentra pistas y marca tu respuesta en el mapa.</p>
            <div className="mode-card__footer">
              <span className="mode-card__meta">5 rondas</span>
              <button type="button" className="mode-card__action" onClick={onStartStreetView}>Explorar <span aria-hidden="true">→</span></button>
            </div>
          </article>
        </div>
      </section>
      <p className="start-screen__footer">Natural Earth · U.S. Census Bureau · FlagCDN · Google Street View · OpenStreetMap</p>
    </main>
  );
}
