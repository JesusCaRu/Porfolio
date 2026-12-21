import { useState } from 'react';
import { Flag, Play } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import './arcade.css';

type Game = typeof import('./Game').default;

export default function Arcade() {
  const { language } = useLanguage();
  const es = language === 'es';
  const [GameView, setGameView] = useState<Game | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function launch() {
    setFailed(false);
    setLoading(true);
    try {
      const module = await import('./Game');
      setGameView(() => module.default);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="arcade">
      <button
        type="button"
        className="console-shell"
        aria-haspopup="dialog"
        aria-busy={loading}
        disabled={loading}
        onClick={launch}
      >
        <span className="console-top" aria-hidden="true">
          <span className="power-light" /> JCR
          <span className="speaker" />
        </span>
        <span className="screen-frame">
          <img width="960" height="540" src="/images/sierra-shift.webp" alt="Sierra Shift" />
        </span>
        <span className="console-controls">
          <span className="circuit-count">
            <Flag size={17} />
            {es ? '5 circuitos' : '5 tracks'}
          </span>
          <span className="play-key">
            <Play size={16} fill="currentColor" />
            {loading ? (es ? 'Cargando' : 'Loading') : es ? 'Jugar' : 'Play'}
          </span>
        </span>
      </button>
      {failed && (
        <p role="alert">
          {es ? 'No se pudo cargar el juego. Vuelve a intentarlo.' : 'Game failed to load. Please try again.'}
        </p>
      )}
      {GameView && <GameView onClose={() => setGameView(null)} />}
    </div>
  );
}
