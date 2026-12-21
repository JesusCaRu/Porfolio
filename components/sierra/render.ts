import { charge, type Race } from './race';
import { hull, ship } from './ship';
import { W, H, horizon, glow, layer, landscape, poly, scenery, worlds } from './world';

const centre = W / 2;
const laneWidth = 218;
const depth = 22;
const roadHeight = 247;

function crystal() {
  return layer(168, 175, (c) => {
    glow(c, 84, 86, 84, '#34fffbd9');
    c.translate(84, 86);
    poly(c, '#062651', 0, -57, 41, 0, 0, 57, -41, 0);
    poly(c, '#eaffff', 0, -51, 36, 0, 0, 51, -36, 0);
    poly(c, '#00faeb', 0, -47, 30, 0, 0, 46, -30, 0);
    poly(c, '#1d6bff', -30, 0, 30, 0, 0, 46);
    poly(c, '#00b9ff', 0, -47, 30, 0, 0, 24);
    poly(c, '#ffffff', 0, -47, 0, 13, -16, 0);
    poly(c, '#c7ffff', 0, 13, 16, 0, 0, 36);
  });
}

function barrier() {
  return layer(220, 128, (c) => {
    poly(c, '#480e43', 8, 126, 0, 100, 21, 28, 44, 19, 176, 19, 199, 28, 220, 100, 212, 126);
    poly(c, '#ff3153', 3, 104, 21, 28, 199, 28, 217, 104);
    poly(c, '#ff715c', 21, 28, 44, 13, 176, 13, 199, 28);
    poly(c, '#fff0b0', 18, 36, 21, 26, 199, 26, 202, 36);
    poly(c, '#94123b', 12, 94, 24, 44, 196, 44, 208, 94);
    for (const x of [37, 93, 149]) {
      poly(c, '#fff3c9', x, 84, x + 18, 57, x + 36, 84, x + 24, 84, x + 18, 75, x + 12, 84);
    }
    c.fillStyle = '#ff8294';
    c.fillRect(10, 104, 200, 6);
    c.fillStyle = '#ff325a';
    c.fillRect(17, 114, 42, 6);
    c.fillRect(161, 114, 42, 6);
  });
}

export function renderer(canvas: HTMLCanvasElement, level: number) {
  const c = canvas.getContext('2d', { alpha: false })!;
  const backdrop = landscape(level);
  const object = scenery(level);
  const racer = hull(),
    gem = crystal(),
    danger = barrier();
  const [, , , gold, , , pink, aqua] = worlds[level];
  const asphalt = c.createLinearGradient(0, horizon, 0, H);
  asphalt.addColorStop(0, '#805697');
  asphalt.addColorStop(0.28, '#33205d');
  asphalt.addColorStop(1, '#0c102e');
  const lamp = layer(130, 236, (ctx) => {
    poly(ctx, '#11102c', 53, 236, 57, 51, 75, 51, 78, 236);
    poly(ctx, aqua, 61, 215, 61, 38, 70, 38, 70, 215);
    glow(ctx, 65, 56, 64, aqua + 'ac');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(62, 34, 6, 78);
  });
  const point = (k: number) => ({
    x: centre + turn * (1 - k) * (1 - k) - drift * k,
    y: horizon + roadHeight * k,
    w: k * laneWidth,
    k,
  });
  let turn = 0,
    drift = 0;
  const project = (z: number) => point(depth / (depth + z));
  type Point = ReturnType<typeof point>;
  function strip(a: Point, b: Point, x: number, x2: number, color: string) {
    poly(
      c,
      color,
      a.x + a.w * x,
      a.y,
      a.x + a.w * x2,
      a.y,
      b.x + b.w * x2,
      b.y + 0.6,
      b.x + b.w * x,
      b.y + 0.6,
    );
  }

  function road(distance: number) {
    // A continuous surface below the painted strips prevents subpixel seams.
    c.fillStyle = asphalt;
    c.beginPath();
    for (let i = 0; i <= 36; i++) {
      const p = point(i / 26);
      c.lineTo(p.x - p.w * 1.73, p.y);
    }
    for (let i = 36; i >= 0; i--) {
      const p = point(i / 26);
      c.lineTo(p.x + p.w * 1.73, p.y);
    }
    c.fill();
    for (let i = 0; i < 20; i++) {
      const a = point(i / 14),
        b = point((i + 1) / 14);
      for (const s of [-1, 1]) {
        strip(a, b, s * 1.53, s * 1.73, '#161333');
        strip(a, b, s * 1.55, s * 1.71, pink + '7a');
        strip(a, b, s * 1.53, s * 1.56, '#fff4fa');
        strip(a, b, s * 1.68, s * 1.71, pink);
        strip(a, b, s * 1.25, s * 1.52, pink + '1d');
        strip(a, b, s * 0.49, s * 0.51, '#dfadff61');
        strip(a, b, s * 1.47, s * 1.5, aqua);
      }
    }
    const offset = distance % 8;
    for (let i = 24; i >= 0; i--) {
      const z = 8 * i - offset;
      const a = project(z + 8),
        b = project(z);
      strip(project(z + 0.14), b, -1.49, 1.49, '#ccbbff40');
      for (const s of [-1, 1]) {
        strip(a, project(z + 4), s * 0.482, s * 0.518, '#f3edffeb');
        strip(project(z + 6), b, s * 1.56, s * 1.68, (i + Math.floor(distance / 8)) % 2 ? pink : '#faf3ff');
      }
    }
    for (let i = 8; i >= 0; i--) {
      const z = 24 * i - (distance % 24);
      if (z < -6) continue;
      const p = project(z);
      const k = p.k;
      for (const side of [-1, 1]) {
        const x = p.x + side * p.w * 1.81;
        c.drawImage(lamp, x - 65 * k, p.y - 236 * k, 130 * k, 236 * k);
        if ((i + Math.floor(distance / 24)) % 2 === 0) {
          c.save();
          c.translate(p.x + side * p.w * 2.39, p.y + 5);
          c.scale(-side * k, k);
          c.drawImage(object, -250, -500);
          c.restore();
        }
      }
    }
  }

  function pickup(x: number, y: number, size: number, time: number) {
    const w = 168 * size * (0.84 + 0.16 * Math.cos(time * 5));
    const top = y - (139 + Math.sin(time * 4) * 7) * size;
    c.drawImage(gem, x - w / 2, top, w, 175 * size);
    c.fillStyle = '#63fffad9';
    c.beginPath();
    c.ellipse(x, y - 2, 22 * size, 4 * size, 0, 0, Math.PI * 2);
    c.fill();
  }

  function finish(race: Race) {
    const z = race.length - race.distance;
    if (z > 110) return;
    const p = project(z);
    c.save();
    c.translate(p.x, p.y);
    c.scale(p.k, p.k);
    c.fillStyle = aqua;
    c.fillRect(-340, -204, 680, 68);
    c.fillRect(-340, -200, 18, 200);
    c.fillRect(322, -200, 18, 200);
    for (let i = 0; i < 34; i++)
      for (let j = 0; j < 3; j++) {
        c.fillStyle = (i + j) % 2 ? '#ffffff' : '#100f2b';
        c.fillRect(i * 20 - 340, -200 + j * 20, 20, 20);
      }
    c.restore();
  }

  return function draw(race: Race, reduced: boolean, cover = false) {
    const { distance, time, x, height, bank, sparkle, impact } = race;
    const t = reduced ? 0 : time;
    const exit = reduced ? 0 : Math.min(1, race.outro / 0.65);
    const d = cover ? 22 : distance;
    turn = cover ? 18 : reduced ? 0 : Math.sin(distance / 79) * 100 + Math.sin(distance / 36) * 38;
    drift = x * 61;
    c.save();
    c.scale(canvas.width / W, canvas.height / H);
    c.drawImage(backdrop, Math.round(-90 + turn * 0.35 - drift * 0.28), 0);
    road(d);
    if (!cover) {
      finish(race);
      for (let i = race.rows.length - 1; i >= Math.max(0, race.next - 1); i--) {
        const row = race.rows[i],
          z = row.z - distance;
        if (z > 130 || z < -5) continue;
        const p = project(z);
        c.globalAlpha = Math.min(1, (130 - z) / 30);
        for (let lane = 0; lane < 3; lane++) {
          const item = row.lanes[lane],
            px = p.x + p.w * (lane - 1);
          if (item === '*' && !row.done) pickup(px, p.y, p.k, t);
          if (item === 'X') {
            c.drawImage(danger, px - 102 * p.k, p.y - 115 * p.k, 204 * p.k, 116 * p.k);
          }
        }
        c.globalAlpha = 1;
      }
    } else {
      for (const side of [-1, 1])
        for (const z of [34, 16, 5]) {
          const p = project(z);
          pickup(p.x + side * p.w * 1.03, p.y, p.k * 0.8, z);
        }
    }
    // Spray from the water, rain in the city, orbital speed streaks.
    if (!reduced || cover) {
      for (let i = 0; i < (level === 3 ? 110 : 52); i++) {
        const f = ((i * 43 + d * 3) % 99) / 99;
        const start = (i % 2 ? 1 : -1) * (260 + ((i * 571) % 574));
        const px = centre + start * f,
          py = 180 + (((i * 73) % 488) - 123) * f;
        const dx = level === 3 ? 2 : start * f * 0.083;
        if (Math.abs(px - centre) < 180) continue;
        poly(
          c,
          i % 3 ? '#ffffff63' : gold + 'b0',
          px,
          py,
          px + dx,
          py + (level === 3 ? 22 : (py - 180) * 0.083),
          px,
          py + 2.5,
        );
      }
    }
    const zoom = race.finished ? exit * exit : 0;
    const px = centre + (x * laneWidth - drift) * (1 - zoom) + turn * zoom,
      ground = horizon + roadHeight;
    const py = ground - 43 - height * 132 + Math.sin(t * 5) * 3 - zoom * 245;
    if (!reduced && race.energy === charge) {
      for (let i = 0; i < 20; i++) {
        const k = (i * 0.123 + time * 1.35) % 1;
        const side = i % 2 ? 1 : -1;
        const edge = centre + side * (230 + 320 * k);
        const y = 70 + ((i * 113) % 443);
        poly(c, '#67fffe9c', edge, y, edge + side * 95 * k, y + (y - 210) * 0.2 * k, edge, y + 3 * k);
      }
    }
    c.fillStyle = '#05092090';
    c.beginPath();
    c.ellipse(px, ground, (94 - height * 40) * (1 - exit), 16, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.translate(px, py);
    const scale = cover ? 1.24 : (0.75 + height * 0.065) * (1 - exit * exit);
    c.scale(scale, scale);
    if (!reduced) c.rotate(cover ? -0.09 : bank * 0.34 + (!race.lives ? exit * 3 : 0));
    ship(c, racer, t, race.energy === charge, reduced);
    c.restore();
    if (exit > 0) {
      if (race.finished) {
        for (let i = 0; i < 88; i++) {
          const x = (i * 127) % W,
            y = (i * 67) % H;
          c.fillStyle = [gold, pink, aqua, '#ffffff'][i % 4];
          c.fillRect(x + Math.sin(i + exit * 5) * 25, y - 152 + exit * 282, 6, 14);
        }
      } else {
        glow(c, px, py, 190 * exit, '#ffb03be6');
        for (let i = 0; i < 54; i++) {
          const a = i * 2.39,
            r = exit * (110 + i * 4);
          c.fillStyle = i % 2 ? '#ff6958' : '#ffeb97';
          c.fillRect(px + Math.cos(a) * r, py + Math.sin(a) * r, 16 * (1 - exit), 9);
        }
      }
    } else if (impact || sparkle) {
      const color = impact && !race.shieldBroke ? '#ff6364' : '#53fff1';
      const ratio = 1 - (impact || sparkle) / 0.44;
      if (!reduced) {
        for (let i = 0; i < 22; i++) {
          const a = i * 2.4,
            r = 42 + ratio * (80 + i * 6);
          const cx = px + Math.cos(a) * r,
            cy = py + Math.sin(a) * r;
          c.fillStyle = i % 3 ? color : '#ffffff';
          c.fillRect(cx, cy, 9 * (1 - ratio), 9 * (1 - ratio));
        }
      }
      if (impact) {
        c.lineWidth = 28;
        c.strokeStyle = color;
        c.globalAlpha = 1 - ratio;
        c.strokeRect(0, 0, W, H);
      }
    }
    c.restore();
  };
}
