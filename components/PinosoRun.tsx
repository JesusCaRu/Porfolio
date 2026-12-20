import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Trophy, ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { createScene, WIDTH, HEIGHT, PLAYER } from './pinosoArt';
import './pinoso.css';

type Phase = 'intro' | 'playing' | 'paused' | 'over';
const recordKey = 'pinoso-run-best';
const flight = 0.8;

function newRun() {
  return { distance: 0, airtime: 0, obstacle: 222, collected: [0, 0, 0], score: 0, passed: 0 };
}

export default function PinosoRun() {
  const { language } = useLanguage();
  const es = language === 'es';
  const screen = useRef<HTMLButtonElement>(null);
  const playKey = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef(newRun());
  const scene = useRef<ReturnType<typeof createScene> | null>(null);
  const [phase, setPhase] = useState<Phase>('intro');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(recordKey)) || 0);
    } catch {
      // Storage can be disabled in private browsing.
    }
  }, []);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d', { alpha: false });
    if (!ctx) return;
    scene.current = createScene(ctx);
    scene.current(0, 0, 133, game.current.collected, true, false);
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const view = screen.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const pause = () => setPhase((current) => (current === 'playing' ? 'paused' : current));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.65) pause();
      },
      { threshold: 0.65 },
    );
    observer.observe(view);
    const checkFocus = (e: FocusEvent) => {
      if (e.target instanceof Element && e.target.closest('dialog')) pause();
    };
    document.addEventListener('focusin', checkFocus);
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', pause);
    const run = game.current;
    let frame = 0;
    let last = performance.now();
    function tick(now: number) {
      // Cap the time step so a delayed frame cannot skip a collision.
      const dt = Math.max(0, Math.min((now - last) / 1000, 1 / 30));
      last = now;
      const speed = Math.min(166, 99 + run.passed * 4);
      run.distance += speed * dt;
      run.obstacle -= speed * dt;
      run.airtime = Math.max(0, run.airtime - dt);
      const t = run.airtime / flight;
      const jump = 4 * 45 * t * (1 - t);
      const gap = run.obstacle - PLAYER;
      for (let i = 0; i < 3; i++) {
        const starGap = gap + (i - 1) * 23;
        const height = i === 1 ? 52 : 42;
        if (!run.collected[i] && Math.abs(starGap) < 10 && jump + 19 >= height - 6 && jump <= height) {
          run.collected[i] = run.distance;
          run.score++;
        }
      }
      if (run.obstacle < -35) {
        run.obstacle = WIDTH + 25 + Math.random() * 65;
        run.collected.fill(0);
        run.passed++;
      }
      scene.current?.(run.distance, jump, run.obstacle, run.collected, false, reduce.matches);
      if (run.score !== shownScore) {
        shownScore = run.score;
        setScore(run.score);
      }
      if (gap < 12 && gap > -10 && jump < 9) {
        setPhase('over');
        if (run.score > best) {
          setBest(run.score);
          try {
            localStorage.setItem(recordKey, String(run.score));
          } catch {
            /* Storage is optional. */
          }
        }
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    let shownScore = run.score;
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('focusin', checkFocus);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [phase, best]);

  function action() {
    if (phase === 'playing') {
      if (game.current.airtime === 0) game.current.airtime = flight;
      return;
    }
    if (phase !== 'paused') {
      game.current = newRun();
      setScore(0);
    }
    const button = playKey.current;
    const rect = screen.current?.getBoundingClientRect();
    if (button && rect && (rect.top < 90 || button.getBoundingClientRect().bottom > window.innerHeight)) {
      screen.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    button?.focus({ preventScroll: true });
    setPhase('playing');
  }

  const labels = es
    ? { intro: 'Jugar', playing: 'Saltar', paused: 'Seguir', over: 'Otra vez' }
    : { intro: 'Play', playing: 'Jump', paused: 'Resume', over: 'Retry' };
  const Icon = phase === 'over' ? RotateCcw : phase === 'playing' ? ArrowUp : Play;
  const hint = es
    ? 'Toca o pulsa espacio para saltar. Recoge estrellas y esquiva los bichos.'
    : 'Tap or press Space to jump. Collect stars and dodge the bugs.';
  return (
    <div
      className="arcade"
      role="group"
      aria-label="Pinoso Run"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && phase === 'playing') {
          setPhase('paused');
          return;
        }
        if (e.target !== screen.current && e.target !== playKey.current) return;
        if ([' ', 'ArrowUp', 'Enter'].includes(e.key)) {
          e.preventDefault();
          if (!e.repeat) action();
        }
      }}
    >
      <div className="console-shell">
        <div className="console-top" aria-hidden="true">
          <span className="power-light" />
          <span>JCR</span>
          <span className="speaker" />
        </div>
        <div className="screen-frame">
          <button
            className="game-screen"
            ref={screen}
            onClick={action}
            aria-describedby="game-hint"
            aria-label={'Pinoso Run · ' + labels[phase]}
          >
            <canvas width={WIDTH} height={HEIGHT} ref={canvas} aria-hidden="true" />
            {phase === 'playing' && (
              <span aria-hidden="true" className="points">
                ★ {score}
              </span>
            )}
            {(phase === 'over' || phase === 'paused') && (
              <span aria-hidden="true" className="screen-overlay">
                <strong>
                  {phase === 'paused' ? (es ? 'Pausa' : 'Paused') : es ? 'Fin de partida' : 'Game over'}
                </strong>
                <span>
                  ★ {score} {es ? 'puntos' : 'points'}
                </span>
              </span>
            )}
          </button>
        </div>
        <div className="console-controls">
          <div className="record">
            <Trophy size={18} />
            <span>
              {es ? 'Récord' : 'Best'} <b>{best}</b>
            </span>
          </div>
          <button
            className="pause-key"
            disabled={phase === 'intro' || phase === 'over'}
            aria-label={phase === 'paused' ? labels.paused : es ? 'Pausa' : 'Pause'}
            onClick={() => (phase === 'paused' ? action() : setPhase('paused'))}
          >
            {phase === 'paused' ? <Play size={16} /> : <Pause size={16} />}
          </button>
          <button ref={playKey} className="play-key" onClick={action} aria-describedby="game-hint">
            <Icon size={16} strokeWidth={3} />
            {labels[phase]}
          </button>
        </div>
      </div>
      <p id="game-hint">{hint}</p>
      <span className="sr-only" role="status">
        {phase === 'over'
          ? (es ? 'Fin de partida. Puntos ' : 'Game over. Score ') + score
          : phase === 'paused'
            ? es
              ? 'En pausa'
              : 'Paused'
            : ''}
      </span>
    </div>
  );
}
