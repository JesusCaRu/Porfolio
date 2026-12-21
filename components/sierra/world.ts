export type Brush = CanvasRenderingContext2D;
export const W = 960;
export const H = 540;
export const horizon = 207;

export function layer(w: number, h: number, draw: (c: Brush) => void) {
  const img = document.createElement('canvas');
  img.width = w;
  img.height = h;
  draw(img.getContext('2d')!);
  return img;
}

export function poly(c: Brush, color: string, ...xy: number[]) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(xy[0], xy[1]);
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
  c.closePath();
  c.fill();
}

export function glow(c: Brush, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function randomSequence(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// Sky, horizon, mountain faces, water and track lighting for each sector.
export const worlds = [
  ['#261973', '#c842a7', '#ff896c', '#ffda7c', '#763683', '#281e55', '#ff4bae', '#4afaff'],
  ['#370d46', '#aa194a', '#ff6635', '#ffdc7f', '#a0384e', '#361534', '#ff773e', '#ffe658'],
  ['#050f42', '#12479c', '#11cbcd', '#b2ffef', '#356bba', '#121954', '#2cdfff', '#63ffd6'],
  ['#110831', '#381c87', '#db2b96', '#ff739e', '#5c1f89', '#161138', '#fe36da', '#1cf3ff'],
  ['#040820', '#181961', '#6735b5', '#f992eb', '#56298d', '#1b134b', '#bd64ff', '#54fffa'],
];

export function landscape(level: number) {
  const [night, sky, rose, gold, mauve, shadow, flare, light] = worlds[level];
  const rand = randomSequence(141 + 67 * level);
  // Overscan lets the skyline track turns without exposing the edge.
  return layer(W + 180, H, (c) => {
    const wide = c.canvas.width;
    const gradient = c.createLinearGradient(0, 0, 0, horizon + 16);
    [night, sky, rose, gold].forEach((color, i) => gradient.addColorStop([0, 0.48, 0.8, 1][i], color));
    c.fillStyle = gradient;
    c.fillRect(0, 0, wide, H);
    const sx = [573, 670, 395, 460, 717][level];
    const sy = [142, 113, 90, 116, 94][level];
    const r = [86, 70, 47, 72, 86][level];
    glow(c, sx, sy, 225, gold + 'bd');
    for (let i = 0; i < 235; i++) {
      const x = rand() * wide,
        y = rand() * 149;
      c.fillStyle = i % 2 ? '#fff1fd88' : '#ffffffdd';
      c.fillRect(x, y, 1.6, 1.6);
      if (i % 19 === 0) {
        c.fillRect(x - 3, y, 8, 1);
        c.fillRect(x, y - 3, 1, 8);
      }
    }
    if (level === 2) {
      for (let x = 0; x < wide; x++) {
        const y = 55 + Math.sin(x / 88) * 32 + Math.sin(x / 34) * 9;
        const beam = c.createLinearGradient(x, y - 90, x, y + 5);
        beam.addColorStop(0, '#29ffc200');
        beam.addColorStop(0.85, '#63ffcb99');
        beam.addColorStop(1, '#16fdd400');
        c.globalAlpha = 0.5 + rand() * 0.5;
        c.fillStyle = beam;
        c.fillRect(x, y - 90, 1, 96);
      }
      c.globalAlpha = 1;
    }
    const sun = c.createLinearGradient(0, sy - r, 0, sy + r);
    sun.addColorStop(0, level === 4 ? '#fbb4ff' : '#ffffe4');
    sun.addColorStop(0.46, level >= 2 ? light : '#ffeb70');
    sun.addColorStop(1, level >= 2 ? sky : '#ff5764');
    c.save();
    c.beginPath();
    c.arc(sx, sy, r, 0, Math.PI * 2);
    c.clip();
    c.fillStyle = sun;
    c.fillRect(sx - r, sy - r, r * 2, r * 2);
    if (level === 4) {
      glow(c, sx - 12, sy + 32, 126, night);
      c.fillStyle = '#352174';
      c.beginPath();
      c.arc(sx - 8, sy + 15, 85, 0, Math.PI * 2);
      c.fill();
    } else if (level !== 2) {
      c.fillStyle = gradient;
      for (let y = sy - 12; y < sy + r; y += 11) c.fillRect(sx - r, y, r * 2, 2 + (y - sy) * 0.058);
    }
    c.restore();
    if (level === 4) {
      for (let i = 0; i < 10; i++) {
        c.strokeStyle = i % 3 ? '#f6caff97' : '#8beaff';
        c.beginPath();
        c.ellipse(sx, sy, 149 + i * 3, 21 + i, -0.24, -0.35, Math.PI + 0.35);
        c.stroke();
      }
    }
    for (let i = 0; i < 62; i++) {
      const x = rand() * wide,
        y = 67 + rand() * 125,
        w = 34 + rand() * 153;
      poly(c, gold + '44', x, y, x + w * 0.4, y - rand() * 5, x + w, y, x + w * 0.2, y + 2);
    }
    for (let row = 0; row < 3; row++) {
      const wall = [mauve + '85', mauve, shadow][row];
      for (let x = -55; x < wide; x += 26 + rand() * 74) {
        const side = Math.min(1, Math.abs(x - wide / 2) / 405);
        const y = 186 + row * 12 - (21 + rand() * 77) * (side + 0.14) * (level === 2 ? 1.55 : 1);
        const width = 50 + rand() * 106;
        const flat = level === 1 ? 36 : 1;
        poly(c, wall, x - width, 224, x - flat, y + 5, x, y, x + flat, y + 3, x + width, 224);
        poly(
          c,
          rose + '52',
          x - flat,
          y + 5,
          x,
          y,
          x + flat,
          y + 3,
          x + width * 0.62,
          y + (224 - y) * 0.62,
          x + 8,
          y + 12,
          x + 16,
          y + 25,
        );
        if (level === 2)
          poly(
            c,
            '#eeffffcc',
            x - 24,
            y + 18,
            x,
            y,
            x + 28,
            y + 20,
            x + 6,
            y + 11,
            x + 1,
            y + 17,
            x - 8,
            y + 10,
          );
      }
    }
    if (level === 3 || level === 0) {
      const city = level === 3;
      for (let x = 0; x < wide; x += 7 + rand() * 17) {
        const y = 215 - (rand() * (city ? 152 : 39) + 6) * Math.min(1, Math.abs(x - wide / 2) / 290);
        const w = 8 + rand() * 19;
        c.fillStyle = shadow;
        c.fillRect(x, y, w, 225 - y);
        c.fillRect(x + 4, y - 5, w * 0.5, 10);
        c.fillStyle = mauve;
        c.fillRect(x + 1, y, w * 0.3, 220 - y);
        c.fillStyle = rand() < 0.5 ? light : gold;
        if (rand() < 0.4) {
          c.fillRect(x + w / 2, y - 17, 1, 18);
          c.fillRect(x + w / 2 - 1, y - 17, 3, 3);
          if (city) c.fillRect(x + 2, y, 2, 215 - y);
        }
        for (let h = y + 4; h < 216; h += 6) if (rand() < 0.57) c.fillRect(x + w * 0.52, h, w * 0.35, 2);
      }
    }
    const water = c.createLinearGradient(0, 219, 0, H);
    water.addColorStop(0, rose);
    water.addColorStop(0.23, mauve);
    water.addColorStop(1, night);
    c.fillStyle = water;
    c.fillRect(0, 219, wide, H);
    for (let i = 0; i < 1260; i++) {
      const x = rand() * wide,
        y = 219 + rand() * 318;
      c.fillStyle = Math.abs(x - sx) < rand() * 116 ? gold + 'be' : rand() < 0.5 ? shadow + '5e' : rose + '63';
      c.fillRect(x, y, rand() * 62, rand() * 2.2);
    }
    for (let y = 228; y < H; y += 5 + (y - 219) * 0.24) {
      c.fillStyle = flare + '77';
      c.fillRect(0, y, wide, 1.3);
    }
    for (let i = -16; i <= 16; i++)
      poly(c, flare + '57', 570 + i * 39, 221, 570 + i * 295, H, 572 + i * 295, H);
  });
}
// Trackside sprites share a ground anchor at the centre of their bottom edge.
export function scenery(level: number) {
  const [, , rose, gold, mauve, shadow, flare, light] = worlds[level];
  return layer(500, 500, (c) => {
    c.translate(250, 500);
    if (level === 0) {
      poly(c, shadow, -18, 0, 9, -143, 64, -302, 84, -296, 31, -138, 15, 0);
      poly(c, rose, 15, 0, 28, -142, 78, -286, 35, -139, 21, 0);
      for (let i = 1; i < 15; i++)
        poly(c, '#171138', i * 2 - 15, -i * 10, i * 2 + 10, -i * 10 + 3, i * 2 - 12, -i * 10 + 6);
      c.translate(69, -297);
      for (let i = 0; i < 11; i++) {
        c.save();
        c.rotate((i - 5) * 0.49);
        const w = i % 2 ? 152 : 181;
        poly(c, shadow, 0, 0, 50, -37, w * 0.64, -40, w * 0.9, -16, w, 4, w * 0.7, -12, 70, -8);
        poly(c, mauve, 0, 0, 50, -37, w * 0.64, -40, w * 0.8, -26, w * 0.5, -31);
        for (let t = 0; t < 10; t++) {
          const x = 13 + t * 14,
            y = -25 * Math.sin((x / w) * Math.PI);
          poly(c, shadow, x, y, x + 19, y - 2, x + 27, y + 19 + 9 * Math.sin(t));
        }
        c.restore();
      }
    } else if (level === 1 || level === 2) {
      for (let i = -1; i <= 1; i++) {
        const x = i * 76,
          h = i === 0 ? 346 : 180;
        const top = level === 1 ? 52 : 0;
        poly(c, shadow, x - 75, 0, x - top, -h + 6, x + top, -h, x + 75, 0);
        poly(c, mauve, x - 75, 0, x - top, -h + 6, x - 12, -h, x - 15, -28);
        poly(c, light, x + top, -h, x + 75, 0, x + 47, -36);
        poly(c, gold, x - top, -h + 6, x + top, -h, x - 11, -h + 33);
        poly(c, rose, x - 66, -34, x - top, -h + 7, x - 32, -109);
      }
    } else {
      poly(c, '#100d2b', -68, 0, -68, -332, -19, -411, 44, -411, 63, -349, 63, 0);
      poly(c, mauve, -68, 0, -68, -332, -19, -411, -19, 0);
      poly(c, light, 59, 0, 59, -348, 45, -396, 67, -348, 67, 0);
      for (let i = 0; i < 19; i++) {
        c.fillStyle = i % 4 ? flare : light;
        c.fillRect(-6, -365 + i * 17, 44, 4);
      }
      glow(c, 35, -365, 61, flare + 'bd');
    }
  });
}
