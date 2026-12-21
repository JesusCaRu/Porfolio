import { glow, layer, poly, type Brush } from './world';

// The ship pivots around its centre of thrust, with mirrored wing geometry.
export function hull() {
  return layer(520, 312, (c) => {
    c.scale(2, 2);
    c.translate(130, 90);
    for (const sign of [-1, 1]) {
      c.save();
      c.scale(sign, 1);
      const shell = '#e5f7ff',
        edge = '#161338',
        blue = '#5f74ad',
        cyan = '#51fbff',
        amber = '#ff7935';
      // Split tail fins and swept wings.
      poly(c, edge, 22, 17, 75, -18, 120, -78, 111, 9, 65, 41, 20, 36);
      poly(c, blue, 56, 4, 116, -72, 100, 16, 68, 31);
      poly(c, shell, 56, 4, 116, -72, 99, -29);
      poly(c, amber, 92, -27, 116, -72, 109, -41);
      poly(c, edge, 26, -32, 122, 6, 118, 20, 54, 39, 20, 29);
      poly(c, shell, 26, -33, 122, 6, 70, 19, 45, 11);
      poly(c, '#98bfea', 28, -21, 122, 6, 71, 16);
      poly(c, amber, 52, -19, 101, 2, 109, 9, 78, 15);
      poly(c, edge, 32, -24, 67, -13, 82, 12, 72, 37, 44, 47, 24, 31);
      poly(c, blue, 41, -19, 62, -12, 79, 11, 45, 5);
      poly(c, cyan, 82, 22, 119, 10, 117, 15, 85, 27);
      // Air intake, engine casing and exhaust bezel.
      poly(c, shell, 22, -44, 50, -25, 64, 10, 28, 12);
      poly(c, '#ffffff', 32, -35, 49, -22, 58, -1, 50, -7);
      poly(c, blue, 22, -34, 29, -35, 45, 4, 30, 6);
      poly(c, amber, 30, -32, 42, -23, 54, 4, 45, 4);
      poly(c, edge, 16, 7, 59, 1, 71, 16, 58, 39, 31, 42, 18, 26);
      poly(c, '#62558f', 22, 9, 58, 5, 66, 16, 56, 36, 32, 38, 23, 25);
      poly(c, '#0c1333', 27, 12, 55, 9, 61, 17, 53, 32, 34, 34, 27, 24);
      poly(c, cyan, 31, 15, 54, 13, 57, 18, 51, 29, 37, 30, 31, 23);
      poly(c, '#f8ffff', 34, 16, 52, 15, 54, 18, 49, 26, 38, 27, 34, 21);
      for (let i = 0; i < 3; i++) poly(c, edge, 70 + i * 5, 1, 72 + i * 5, 1, 77 + i * 5, 8, 75 + i * 5, 8);
      c.restore();
    }
    poly(c, '#0b112b', -30, -6, -17, -54, 0, -68, 17, -54, 30, -6, 19, 31, 0, 45, -19, 31);
    poly(c, '#eefaff', -26, -8, -14, -52, 0, -64, 14, -52, 26, -8, 0, 19);
    poly(c, '#6596cb', -23, -6, -16, -37, 0, -55, 16, -37, 23, -6, 0, 13);
    poly(c, '#192450', -20, -7, -13, -37, 0, -51, 13, -37, 20, -7, 0, 4);
    poly(c, '#32daee', -17, -10, -11, -35, 0, -48, 11, -35, -5, -26);
    poly(c, '#d7ffff', -12, -28, -10, -35, 0, -48, -2, -39);
    poly(c, '#a6bfe3', -21, 2, 0, 12, 21, 2, 13, 19, 0, 31, -13, 19);
    poly(c, '#ffffff', -19, 4, 0, 13, 0, 28, -10, 17);
    poly(c, '#ff496a', -12, 25, 0, 33, 12, 25, 9, 31, 0, 38, -9, 31);
  });
}

export function ship(c: Brush, sprite: HTMLCanvasElement, time: number, shield: boolean, reduced: boolean) {
  const pulse = reduced ? 0 : Math.sin(time * 38);
  for (const side of [-1, 1]) {
    const x = side * 44;
    const tail = 76 + pulse * 10;
    glow(c, x, 43, 60, '#04ccffcc');
    poly(c, '#24a2ff72', x - 17, 20, x + 17, 20, x + side * 25, tail + 47);
    poly(c, '#26faffca', x - 13, 19, x + 13, 19, x + side * 12, tail);
    poly(c, '#ffffff', x - 8, 20, x + 8, 20, x + side * 7, tail - 18);
  }
  c.drawImage(sprite, -130, -90, 260, 156);
  if (shield) {
    c.beginPath();
    c.ellipse(0, -6, 137, 90, 0, 0, Math.PI * 2);
    c.fillStyle = '#57fffd24';
    c.fill();
    c.lineWidth = 3 + pulse;
    c.strokeStyle = '#6cfff7';
    c.stroke();
  }
}
