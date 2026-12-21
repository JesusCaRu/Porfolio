import type { RaceEvent } from './race';

// Short original effects only. No backing track, sample downloads or audio loop.
const notes: Record<RaceEvent, number[]> = {
  turn: [190],
  leap: [330, 660],
  hit: [105, 53],
  break: [800, 400, 200],
  crystal: [740, 988],
  shield: [740, 988, 1480],
  finish: [494, 622, 740, 988, 1480],
  lost: [330, 247, 165],
};

export function play(context: AudioContext | null, event: RaceEvent) {
  if (!context || context.state === 'closed') return;
  const length = event === 'turn' ? 0.06 : 0.16;
  notes[event].forEach((frequency, index) => {
    const start = context.currentTime + index * length * 0.56;
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = event === 'hit' ? 'sawtooth' : 'triangle';
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.085, start + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(volume).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  });
}
