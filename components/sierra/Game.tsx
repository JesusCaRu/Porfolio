import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Diamond,
  Heart,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Race, tracks, loadStars, progressKey, charge, type Control } from './race';
import { renderer } from './render';
import { play } from './sound';
import './game.css';

type Phase = 'ready' | 'playing' | 'paused' | 'won' | 'lost';

function snapshot(run: Race) {
  return {
    lives: run.lives,
    crystals: run.crystals,
    energy: run.energy,
    alert: run.gateAhead <= 0.66 && run.air === 0,
    stars: run.stars,
    goal: run.goal,
  };
}

const keys: Record<string, Control> = {
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
  arrowup: 'jump',
  w: 'jump',
  ' ': 'jump',
};

export default function Game({ onClose }: { onClose: () => void }) {
  const { language } = useLanguage();
  const es = language === 'es';
  const [stars, setStars] = useState(loadStars);
  const [level, setLevel] = useState(() => Math.max(0, stars.indexOf(0)));
  const [phase, setPhase] = useState<Phase>('ready');
  const [stats, setStats] = useState(() => snapshot(new Race(level)));
  const [sound, setSound] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const race = useRef<Race | null>(null);
  const draw = useRef<ReturnType<typeof renderer> | null>(null);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const playing = phase === 'playing';
  const last = level === tracks.length - 1;
  const won = phase === 'won';
  const shield = stats.energy === charge;

  useEffect(() => {
    const context = audio.current;
    if (!sound || !context || playing) return;
    // Let the last note finish, then stop processing audio in the menus.
    const timer = window.setTimeout(() => {
      if (context.state === 'running') void context.suspend();
    }, 560);
    return () => window.clearTimeout(timer);
  }, [sound, playing]);

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const pause = () => setPhase((p) => (p === 'playing' ? 'paused' : p));
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', pause);
    return () => {
      modal.close();
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', pause);
      void audio.current?.close();
    };
  }, []);

  useEffect(() => {
    const canvas = screen.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    draw.current = renderer(canvas, level);
    draw.current(new Race(level), reduced.matches);
    return () => {
      draw.current = null;
    };
  }, [level]);

  useEffect(() => {
    const run = race.current;
    if (!playing || !run) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastTime = performance.now();
    let warning = run.gateAhead <= 0.66 && run.air === 0;
    let nextPaint = 0;
    function tick(now: number) {
      if (!run) return;
      // Substeps keep collisions deterministic on slower phones and after long frames.
      let elapsed = Math.max(0, Math.min(0.08, (now - lastTime) / 1000));
      lastTime = now;
      while (elapsed > 0) {
        const step = Math.min(1 / 120, elapsed);
        run.step(step);
        elapsed -= step;
      }
      // Avoid drawing 120+ full canvases per second on high-refresh screens.
      if (now >= nextPaint || run.events.length) {
        draw.current?.(run, reduced.matches);
        if (bar.current) bar.current.style.transform = 'scaleX(' + run.distance / run.length + ')';
        nextPaint = now + 1000 / 60 - 1;
      }
      const alert = run.gateAhead <= 0.66 && run.air === 0;
      if (run.events.length || warning !== alert) {
        setStats(snapshot(run));
        warning = alert;
        for (const event of run.events) play(audio.current, event);
        run.events.length = 0;
      }
      if ((!run.lives || run.finished) && !reduced.matches && run.outro < 0.65) {
        frame = requestAnimationFrame(tick);
      } else if (!run.lives) {
        setPhase('lost');
      } else if (run.finished) {
        const result = [...stars];
        result[run.level] = Math.max(run.stars, result[run.level]);
        setStars(result);
        try {
          localStorage.setItem(progressKey, JSON.stringify(result));
        } catch {
          // Unlocked circuits still work for this session.
        }
        setPhase('won');
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, stars]);

  function toggleAudio() {
    if (audio.current) {
      void audio.current.close();
      audio.current = null;
      setSound(false);
    } else {
      try {
        audio.current = new AudioContext();
        void audio.current.resume();
        play(audio.current, 'crystal');
        setSound(true);
      } catch {
        setSound(false);
      }
    }
  }

  function start(next = level) {
    if (phase !== 'paused' || next !== level) {
      const run = new Race(next);
      race.current = run;
      setStats(snapshot(run));
      setLevel(next);
    }
    if (audio.current) void audio.current.resume();
    setPhase('playing');
    dialog.current?.focus({ preventScroll: true });
  }
  function select(index: number) {
    race.current = null;
    setLevel(index);
    const preview = new Race(index);
    setStats(snapshot(preview));
    if (index === level) draw.current?.(preview, true);
    setPhase('ready');
  }
  function input(control: Control) {
    if (playing) race.current?.input(control);
  }
  function keyboard(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key.toLowerCase();
    if (key === 'p' && (playing || phase === 'paused')) {
      e.preventDefault();
      if (!e.repeat) playing ? setPhase('paused') : start();
    } else if (playing && Object.hasOwn(keys, key)) {
      if (key === ' ' && e.target instanceof HTMLButtonElement) return;
      e.preventDefault();
      if (!e.repeat) input(keys[key]);
    } else if (e.target === dialog.current && !playing && (key === 'enter' || key === ' ')) {
      e.preventDefault();
      if (!e.repeat) start(won && !last ? level + 1 : level);
    }
  }
  function gesture(e: PointerEvent<HTMLCanvasElement>) {
    if (!playing || !origin.current || !e.isPrimary) return;
    const dx = e.clientX - origin.current.x,
      dy = e.clientY - origin.current.y;
    origin.current = null;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    if (dy < -18 && -dy > Math.abs(dx)) input('jump');
    else if (Math.abs(dx) > 18) input(dx < 0 ? 'left' : 'right');
    else input(x < 0.36 ? 'left' : x > 0.64 ? 'right' : 'jump');
  }
  const action = {
    ready: es ? 'Despegar' : 'Launch',
    paused: es ? 'Seguir' : 'Resume',
    lost: es ? 'Reintentar' : 'Retry',
    won: last ? (es ? 'Repetir' : 'Replay') : es ? 'Siguiente' : 'Next',
    playing: '',
  }[phase];
  const title = {
    ready: tracks[level][language],
    playing: '',
    paused: es ? 'En pausa' : 'Paused',
    lost: es ? 'Nave destruida' : 'Ship lost',
    won: last ? (es ? '¡Meta final!' : 'Final finish!') : es ? '¡Circuito superado!' : 'Track cleared!',
  }[phase];
  const hint = es
    ? 'Recoge cristales y evita el rojo. Cinco cristales te dan un escudo.'
    : 'Collect crystals and avoid red barriers. Five crystals give you a shield.';
  const muteLabel = sound ? (es ? 'Silenciar' : 'Mute') : es ? 'Activar sonido' : 'Enable sound';
  const jumpLabel = es ? 'Saltar' : 'Jump';
  return (
    <dialog
      className="sierra"
      ref={dialog}
      aria-label="Sierra Shift"
      onKeyDown={keyboard}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sierra-panel">
        <div className="race-top">
          <div className="race-name">
            <span>
              {es ? 'Circuito' : 'Track'} {level + 1} / {tracks.length}
            </span>
            <strong>{playing ? tracks[level][language] : 'Sierra Shift'}</strong>
          </div>
          <button onClick={toggleAudio} title={muteLabel} aria-label={muteLabel}>
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          {playing && (
            <button onClick={() => setPhase('paused')} aria-label={es ? 'Pausa' : 'Pause'}>
              <Pause />
            </button>
          )}
          <button onClick={onClose} aria-label={es ? 'Cerrar juego' : 'Close game'}>
            <X />
          </button>
        </div>

        <div className="race-view">
          <canvas
            width={960}
            height={540}
            ref={screen}
            aria-hidden="true"
            onPointerDown={(e) => {
              if (playing && e.isPrimary) {
                origin.current = { x: e.clientX, y: e.clientY };
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            }}
            onPointerCancel={() => {
              origin.current = null;
            }}
            onPointerUp={gesture}
          />
          {playing ? (
            <>
              <div className="race-hud">
                <span role="img" aria-label={stats.lives + (es ? ' vidas' : ' lives')}>
                  {[1, 2, 3].map((n) => (
                    <Heart key={n} className={n <= stats.lives ? 'life' : 'empty'} />
                  ))}
                </span>
                <span>
                  <Diamond className="gem" /> {stats.crystals}
                  {stats.crystals >= stats.goal ? <Check /> : ' / ' + stats.goal}
                </span>
                <span className={shield ? 'charged' : ''}>
                  <Shield /> {shield ? (es ? 'Activo' : 'Ready') : stats.energy + ' / ' + charge}
                </span>
              </div>
              {stats.alert && (
                <strong className="gate-alert">
                  <ArrowUp /> {es ? '¡Salta!' : 'Jump!'}
                </strong>
              )}
              <div className="race-progress">
                <div ref={bar} />
              </div>
            </>
          ) : (
            <div className="race-message" role="status">
              {won && (
                <div
                  className="race-stars"
                  role="img"
                  aria-label={stats.stars + (es ? ' de 3 estrellas' : ' of 3 stars')}
                >
                  {[1, 2, 3].map((n) => (
                    <Star className={n <= stats.stars ? 'bright' : ''} key={n} />
                  ))}
                </div>
              )}
              <strong>{title}</strong>
              {phase === 'ready' ? (
                <p>
                  {level >= 2
                    ? es
                      ? 'Salta cuando una barrera ocupe los tres carriles.'
                      : 'Jump when a barrier spans all three lanes.'
                    : hint}
                </p>
              ) : (
                <p className="race-results">
                  <Diamond /> {stats.crystals} {stats.crystals >= stats.goal ? <Check /> : ' / ' + stats.goal}
                  <Heart /> {stats.lives} / 3 {stats.lives === 3 && <Check />}
                </p>
              )}
              {phase === 'ready' && (
                <div className="tracks" role="group" aria-label={es ? 'Elegir circuito' : 'Choose track'}>
                  {tracks.map((track, i) => {
                    const locked = i > 0 && !stars[i - 1];
                    return (
                      <button
                        key={track.es}
                        disabled={locked}
                        aria-label={
                          i +
                          1 +
                          ' · ' +
                          track[language] +
                          ' · ' +
                          stars[i] +
                          (es ? ' de 3 estrellas' : ' of 3 stars')
                        }
                        aria-pressed={i === level}
                        onClick={() => select(i)}
                      >
                        {locked ? <Lock /> : i + 1}
                        {stars[i] > 0 && <span aria-hidden="true">{'★'.repeat(stars[i])}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="race-controls">
          {playing ? (
            <>
              <button onClick={() => input('left')} aria-label={es ? 'Izquierda' : 'Left'}>
                <ArrowLeft />
              </button>
              <button className="race-go" onClick={() => input('jump')}>
                <ArrowUp />
                {jumpLabel}
              </button>
              <button onClick={() => input('right')} aria-label={es ? 'Derecha' : 'Right'}>
                <ArrowRight />
              </button>
            </>
          ) : (
            <>
              {phase !== 'ready' && (
                <button onClick={() => select(level)}>{es ? 'Circuitos' : 'Tracks'}</button>
              )}
              <button className="race-go" autoFocus onClick={() => start(won && !last ? level + 1 : level)}>
                {phase === 'lost' || (won && last) ? <RotateCcw /> : <Play fill="currentColor" />}
                {action}
              </button>
            </>
          )}
        </div>
        <p className="race-tip">
          {won || phase === 'lost' ? (
            es ? (
              'Gana una estrella por llegar, otra por los cristales y otra por conservar las tres vidas.'
            ) : (
              'Earn one star for finishing, one for crystals and one for keeping all three lives.'
            )
          ) : (
            <>
              <span className="keys-tip">
                {es
                  ? '← → Cambiar de carril · Espacio para saltar · P para pausar'
                  : '← → Change lanes · Space to jump · P to pause'}
              </span>
              <span className="touch-tip">
                {es
                  ? 'Desliza a los lados para girar o hacia arriba para saltar.'
                  : 'Swipe left or right to steer and up to jump.'}
              </span>
            </>
          )}
        </p>
      </div>
    </dialog>
  );
}
