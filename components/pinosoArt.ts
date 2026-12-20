// The landscape, lettering and sprites share the same 240 × 144 pixel grid.
export const WIDTH = 240;
export const HEIGHT = 144;
export const ROOF = 122;
export const PLAYER = 38;

type Brush = CanvasRenderingContext2D;

function paint(ctx: Brush, color: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function layer(draw: (ctx: Brush) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  draw(ctx);
  return canvas;
}

const ink = '#211b46';

function sunset(ctx: Brush) {
  const sky = ctx.createLinearGradient(0, 0, 0, 100);
  sky.addColorStop(0, '#463394');
  sky.addColorStop(0.33, '#ac68ca');
  sky.addColorStop(0.6, '#fa859c');
  sky.addColorStop(0.85, '#ffb57d');
  sky.addColorStop(1, '#ffe7a4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let i = 0; i < 64; i++) {
    const x = (i * 89) % WIDTH,
      y = (i * i * 23) % 59;
    paint(ctx, i % 3 ? '#ffe9d9' : '#ffa9cb', x, y, 1, 1);
    if (i % 11 === 0) {
      paint(ctx, '#fff8dd', x - 1, y, 3, 1);
      paint(ctx, '#fff8dd', x, y - 1, 1, 3);
    }
  }
  for (let y = -19; y <= 19; y++) {
    const r = Math.round(Math.sqrt(19 * 19 - y * y));
    if (y > 4 && y % 4 === 0) continue;
    paint(ctx, y > 0 ? '#ffe08a' : '#fff4b1', 59 - r, 79 + y, 2 * r, 1);
  }
  for (const [x, y, w] of [
    [-6, 47, 37],
    [16, 57, 25],
    [144, 53, 47],
    [212, 32, 31],
    [80, 69, 55],
    [8, 74, 37],
    [201, 64, 43],
  ]) {
    paint(ctx, '#ffb1b2', x, y, w, 2);
    paint(ctx, '#ffb1b2', x + 6, y - 2, w - 15, 2);
    paint(ctx, '#ffcbba', x + 9, y - 4, 9, 2);
    paint(ctx, '#ffcfad', x + w - 7, y + 3, 12, 1);
  }
  for (let i = 0; i < 2; i++) {
    for (let x = 0; x < WIDTH; x += 2) {
      const y = Math.round(
        85 +
          10 * i +
          7 * Math.sin(x * 0.04 - 1 - i * 3) +
          4 * Math.cos(x * 0.087 + i * 2) +
          1.4 * Math.sin(x * 0.32),
      );
      paint(ctx, i ? '#815390' : '#be6c94', x, y, 2, HEIGHT - y);
    }
  }
  for (const [x, y] of [
    [86, 59],
    [94, 55],
    [106, 62],
  ]) {
    paint(ctx, ink, x, y, 2, 1);
    paint(ctx, ink, x + 2, y + 1, 2, 1);
    paint(ctx, ink, x + 4, y, 2, 1);
  }
}

function town(ctx: Brush) {
  // Fixed seed so the same rooftops meet as the background wraps.
  let seed = 5;
  const random = (max: number) => {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * max);
  };
  for (let row = 0; row < 2; row++) {
    for (let x = 0; x < WIDTH;) {
      const w = 10 + random(14);
      const y = 92 + row * 14 + random(11);
      const wall = row ? '#4c386c' : '#af6584';
      const shade = row ? '#392c5e' : '#784c7d';
      paint(ctx, wall, x, y, w, 40);
      paint(ctx, shade, x + w - 5, y, 6, 40);
      paint(ctx, shade, x - 1, y, w + 2, 2);
      paint(ctx, row ? '#af6381' : '#f69386', x, y - 1, w, 1);
      paint(ctx, shade, x + 2, y - 5, 3, 5);
      for (let wx = x + 2; wx < x + w - 6; wx += 5) {
        for (let wy = y + 4; wy < ROOF; wy += 7) paint(ctx, random(3) ? shade : '#ffd58a', wx, wy, 2, 3);
      }
      x += w;
    }
  }
  // The clock tower and cypresses above the roofs.
  const block = (color: string, x: number, y: number, w: number, h: number) => paint(ctx, color, x, y, w, h);
  const tower = '#573866',
    light = '#f39975';
  block(tower, 181, 70, 16, 46);
  block('#c56676', 182, 77, 10, 37);
  block(light, 182, 77, 2, 36);
  block(tower, 179, 73, 20, 3);
  block(light, 179, 73, 16, 1);
  block(tower, 183, 61, 12, 12);
  block('#ffb07e', 185, 64, 2, 7);
  block('#ffb07e', 189, 64, 2, 7);
  block(tower, 181, 60, 16, 2);
  for (let i = 0; i < 6; i++) block(tower, 182 + i, 59 - i, 14 - i * 2, 1);
  block(tower, 188, 49, 1, 7);
  block(tower, 186, 51, 5, 1);
  block(tower, 180, 89, 18, 2);
  block(light, 180, 89, 13, 1);
  block(tower, 184, 78, 9, 9);
  block('#ffdfa2', 185, 79, 7, 7);
  block(tower, 188, 80, 1, 3);
  block(tower, 188, 82, 3, 1);
  block(tower, 186, 96, 3, 8);
  block(tower, 186, 108, 3, 6);
  for (const [x, y] of [
    [12, 79],
    [20, 91],
    [115, 87],
    [153, 95],
    [171, 94],
    [206, 82],
    [214, 90],
    [234, 80],
  ]) {
    block('#362851', x, y, 2, 35);
    block('#342850', x - 1, y + 4, 4, 30);
    block('#32274e', x - 2, y + 9, 6, 25);
    block('#51345f', x - 2, y + 10, 1, 10);
  }
}

function tiles(ctx: Brush) {
  paint(ctx, ink, 0, ROOF, WIDTH, 22);
  paint(ctx, '#ffcf86', 0, ROOF, WIDTH, 2);
  paint(ctx, '#c85763', 0, ROOF + 2, WIDTH, 4);
  for (let x = 0; x < WIDTH; x += 12) {
    paint(ctx, '#ff8b67', x, ROOF + 2, 9, 2);
    paint(ctx, '#7c3d60', x + 10, ROOF + 2, 2, 4);
    paint(ctx, '#593465', x, ROOF + 8, 11, 4);
    paint(ctx, '#3b2855', x + 5, ROOF + 13, 11, 4);
    paint(ctx, '#342452', x, ROOF + 18, 11, 3);
  }
}

const glyphs: Record<string, number[]> = {
  P: [30, 17, 17, 30, 16, 16, 16],
  I: [31, 4, 4, 4, 4, 4, 31],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  S: [15, 16, 16, 14, 1, 1, 30],
  R: [30, 17, 17, 30, 20, 18, 17],
  U: [17, 17, 17, 17, 17, 17, 14],
};
function title(ctx: Brush) {
  const logo = (color: string, offset: number, border: number) => {
    [...'PINOSO RUN'].forEach((letter, i) => {
      glyphs[letter]?.forEach((row, y) => {
        for (let x = 0; x < 5; x++)
          if (row & (16 >> x)) {
            paint(
              ctx,
              color || (i > 6 ? (y < 4 ? '#fff295' : '#ffb23e') : y < 4 ? '#fffcea' : '#ffe0c4'),
              32 + i * 18 + x * 3 - border,
              23 + y * 3 + offset - border,
              3 + border * 2,
              3 + border * 2,
            );
          }
      });
    });
  };
  logo(ink, 3, 2);
  logo(ink, 0, 2);
  logo('#ce4670', 2, 0);
  logo('', 0, 0);
}

const palette: Record<string, string> = {
  k: '#1b153c',
  w: '#fffbeb',
  s: '#a4ace3',
  b: '#232b54',
  c: '#4ff6ff',
  r: '#f65378',
  p: '#ff96ab',
  y: '#ffed74',
  o: '#ff9d29',
};
function sprite(rows: string[]) {
  return layer((ctx) =>
    rows.forEach((row, y) =>
      [...row].forEach((pixel, x) => {
        if (pixel !== '.') paint(ctx, palette[pixel], x, y, 1, 1);
      }),
    ),
  );
}

export function createScene(ctx: Brush) {
  const backdrop = layer(sunset),
    skyline = layer(town),
    floor = layer(tiles),
    logo = layer(title);
  const bot = sprite([
    '....kk.........',
    '...kyyk........',
    '....kk.........',
    '.....k.........',
    '..kkkkkkkkkkk..',
    '.kwwwwwwwwwwwk.',
    'kswwkkkkkkkkkwk',
    'kswbkbbbcbbcbkk',
    'kswbkbbbcbbcbkk',
    'kswbkbbbbbbbbkk',
    '.ksswkkkkkkkwk.',
    '..kkkkkkkkkkk..',
    'krrrkkwwwwsk...',
    '.kkkskwccwskk..',
    '..kwskwwwwkkwk.',
    '...kkkkkkkkkk..',
  ]);
  const bug = sprite([
    '..k.......k..',
    '...k.....k...',
    '..kkkkkkkkk..',
    '.krppppprrrk.',
    'krrkkkkkkkrrk',
    'krkwkkrkwkkrk',
    'krkkkkkkkkkrk',
    '.krrrkkrrrk..',
    'kkkrrrrrrrkkk',
    '..kkkkkkkkk..',
    '..k.......k..',
  ]);
  const star = sprite(['...k...', '..kyk..', '..kyk..', 'kkywykk', '.kyyyk.', '..kok..', '...k...']);
  const repeat = (img: HTMLCanvasElement, offset: number) => {
    const x = Math.floor(offset) % WIDTH;
    ctx.drawImage(img, -x, 0);
    if (x) ctx.drawImage(img, WIDTH - x, 0);
  };
  return (
    distance: number,
    jump: number,
    obstacle: number,
    collected: number[],
    intro: boolean,
    reduce: boolean,
  ) => {
    ctx.drawImage(backdrop, 0, 0);
    repeat(skyline, reduce ? 0 : distance * 0.22);
    repeat(floor, reduce ? 0 : distance);
    const step = jump > 0 ? 1 : Math.floor(distance / 9) % 2;
    paint(ctx, '#291d49', PLAYER - 1, ROOF - 1, 18, 1);
    const y = ROOF - 19 - Math.round(jump);
    ctx.drawImage(bot, PLAYER, y);
    for (let i = 0; i < 2; i++) {
      const x = PLAYER + 3 + i * 6 + (step ? (i ? 2 : -2) : 0);
      paint(ctx, ink, x, y + 16, 5, 3);
      paint(ctx, '#60dcef', x + 1, y + 17, 3, 1);
    }
    ctx.drawImage(bug, Math.round(obstacle), ROOF - 11);
    for (let i = 0; i < 3; i++) {
      const x = Math.round(obstacle + 3 + (i - 1) * 23),
        y = ROOF - (i === 1 ? 52 : 42);
      if (!collected[i]) ctx.drawImage(star, x, y);
      else if (!reduce) {
        const age = distance - collected[i];
        if (age < 25) {
          const spread = 4 + age * 0.42;
          for (const direction of [-1, 1]) {
            paint(ctx, '#fff8c6', x + 3 + direction * spread, y + 2 - age * 0.3, 2, 2);
            paint(ctx, '#ffec70', x + 3, y + 3 + direction * spread, 2, 2);
          }
        }
      }
    }
    if (intro) ctx.drawImage(logo, 0, 0);
  };
}
