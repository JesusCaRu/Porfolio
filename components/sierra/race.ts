// Each beat lists three lanes, from left to right. * = crystal, X = barrier.
// XXX blocks all three lanes and signals a jump.
export const tracks = [
  {
    es: 'Puerto Solar',
    en: 'Solar Harbour',
    speed: 23,
    beat: 1.65,
    chart: '.*. .*X *X. *.. X*. .X* ..* X*. *X. .*X X.* .X* .*.',
  },
  {
    es: 'Cañón de Cobre',
    en: 'Copper Canyon',
    speed: 27,
    beat: 1.5,
    chart: '.*. X.* X.* X*X *X. *XX .*X X*. ..* XX* X*X *.. *XX X*. XX* .X*',
  },
  {
    es: 'Aurora Polar',
    en: 'Polar Aurora',
    speed: 30,
    beat: 1.4,
    chart: '.*. .*X .*. XXX .*. *XX X*. XX* ..* XXX ..* X*X *X. *.. XXX *.. X*X XX*',
  },
  {
    es: 'Distrito Cero',
    en: 'District Zero',
    speed: 34,
    beat: 1.23,
    chart: '.*. XX* X*X *XX *.. XXX X*. .X* *X. X*X XX* XXX ..* X*X *XX X*X XX* X*. XXX .*. *XX',
  },
  {
    es: 'Anillo orbital',
    en: 'Orbital Ring',
    speed: 38,
    beat: 1.09,
    chart:
      '.*. *XX X*X XX* ..* XXX X*X *XX XX* X*. XXX .*. *XX X*X XX* XXX ..* *XX X*X XXX .*. XX* *XX X*X XXX .*.',
  },
];

export type Lane = -1 | 0 | 1;
export type RaceEvent = 'crystal' | 'shield' | 'break' | 'hit' | 'leap' | 'turn' | 'finish' | 'lost';
export type Control = 'left' | 'right' | 'jump';
export const flight = 0.84;
export const charge = 5;
export const progressKey = 'sierra-shift-v1';

export function loadStars() {
  const empty = tracks.map(() => 0);
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(progressKey) || 'null');
    if (Array.isArray(saved)) {
      for (let i = 0; i < empty.length; i++) {
        if (!Number.isInteger(saved[i]) || saved[i] < 1 || saved[i] > 3) break;
        empty[i] = saved[i];
      }
    }
  } catch {
    // Saving is optional.
  }
  return empty;
}

export class Race {
  level: number;
  events: RaceEvent[] = [];
  rows: { z: number; lanes: string; done: boolean }[];
  speed: number;
  length: number;
  goal: number;
  distance = 0;
  time = 0;
  target: Lane = 0;
  x = 0;
  bank = 0;
  air = 0;
  lives = 3;
  crystals = 0;
  energy = 0;
  immunity = 0;
  impact = 0;
  shieldBroke = false;
  outro = 0;
  sparkle = 0;
  next = 0;

  constructor(level: number) {
    this.level = level;
    const track = tracks[level];
    this.speed = track.speed;
    const chart = track.chart.trim().split(' ');
    this.rows = chart.map((lanes, i) => ({
      z: (2.5 + i * track.beat) * track.speed,
      lanes,
      done: false,
    }));
    this.length = this.rows[this.rows.length - 1].z + this.speed * 1.15;
    this.goal = Math.ceil(chart.filter((row) => row.includes('*')).length * 0.7);
  }

  get finished() {
    return this.distance >= this.length;
  }
  get stars() {
    return this.finished && this.lives ? 1 + Number(this.crystals >= this.goal) + Number(this.lives === 3) : 0;
  }
  get height() {
    const t = this.air / flight;
    return 4 * t * (1 - t);
  }
  get gateAhead() {
    const row = this.rows[this.next];
    return row?.lanes === 'XXX' ? (row.z - this.distance) / this.speed : Infinity;
  }

  input(control: Control) {
    if (!this.lives || this.finished) return;
    if (control === 'jump') {
      if (this.air <= 0) {
        this.air = flight;
        this.events.push('leap');
      }
    } else {
      const lane = this.target + (control === 'left' ? -1 : 1);
      if (lane >= -1 && lane <= 1) {
        this.target = lane as Lane;
        this.events.push('turn');
      }
    }
  }

  step(dt: number) {
    if (!this.lives || this.finished) {
      this.outro += dt;
      return;
    }
    this.time += dt;
    this.distance = Math.min(this.length, this.distance + dt * this.speed);
    this.air = Math.max(0, this.air - dt);
    this.immunity = Math.max(0, this.immunity - dt);
    this.impact = Math.max(0, this.impact - dt);
    this.sparkle = Math.max(0, this.sparkle - dt);
    const dx = Math.max(-1, Math.min(1, (this.target - this.x) * 5));
    this.bank += (dx - this.bank) * (1 - Math.exp(-dt * 13));
    this.x += Math.sign(dx) * Math.min(dt * 5.7, Math.abs(this.target - this.x));
    const row = this.rows[this.next];
    if (row && this.distance >= row.z) {
      this.next++;
      row.done = true;
      const slot = Math.round(this.x) + 1;
      const item = row.lanes[slot];
      if (item === '*' && this.height < 0.66) {
        this.crystals++;
        const charged = this.energy === charge - 1;
        this.energy = Math.min(charge, this.energy + 1);
        this.sparkle = 0.44;
        this.events.push(charged ? 'shield' : 'crystal');
      } else if (item === 'X' && this.height < 0.33 && !this.immunity) {
        const protectedHit = this.energy === charge;
        this.shieldBroke = protectedHit;
        if (!protectedHit) this.lives--;
        this.energy = 0;
        this.impact = 0.38;
        this.immunity = 1;
        this.events.push(protectedHit ? 'break' : 'hit');
        if (this.lives === 0) this.events.push('lost');
      }
    }
    if (this.finished) this.events.push('finish');
  }
}
