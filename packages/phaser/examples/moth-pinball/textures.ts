// Moth textures: lit garden table, ground and every part, all drawn in code
import * as Phaser from 'phaser';
import { seeded } from '@/random.ts';
import { ARCH, FLIPPER_LEN, H, W } from './geometry.ts';
import { canvas, dome, dot, litPair, mix, tone, type Draw } from './art.ts';

export const TABLE = { pad: 16, scale: 2 };
export const FLIP_PAD = 12;
export const FLIP_THICK = 28;
export const CAP_TINTS = [0xffb347, 0xff7aa8, 0x66e0c8];

const GREENS = ['#14291e', '#1a3526', '#0e2018', '#173022'];
const STONES = ['#2c3a3f', '#33434a', '#2a363c', '#38474c'];

/** The table: hedge all round, a flagstone path inside the playfield, moss and fallen leaves. */
const drawTable: Draw = (ctx, mode) => {
  const { pad, scale } = TABLE;
  const rand = seeded(7);
  ctx.setTransform(scale, 0, 0, scale, pad * scale, pad * scale);
  ctx.fillStyle = tone(mode, '#0f1c16', 120);
  ctx.fillRect(-pad, -pad, W + pad * 2, H + pad * 2);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = tone(mode, GREENS[Math.floor(rand() * GREENS.length)]!, 110 + rand() * 100);
    ctx.beginPath();
    ctx.ellipse(-pad + rand() * (W + pad * 2), -pad + rand() * (H + pad * 2), 5 + rand() * 6, 3 + rand() * 4, rand() * 3, 0, 7);
    ctx.fill();
  }
  const field = (): void => {
    ctx.beginPath();
    ctx.moveTo(0, H + 4);
    ctx.lineTo(0, ARCH.cy);
    ctx.arc(ARCH.cx, ARCH.cy, ARCH.r, Math.PI, Math.PI * 2);
    ctx.lineTo(W, H + 4);
    ctx.closePath();
  };
  ctx.save();
  field();
  ctx.clip();
  ctx.fillStyle = tone(mode, '#1c2b27', 88);
  ctx.fillRect(0, 0, W, H);
  // Flagstones in rough rows.
  for (let y = -10, row = 0; y < H; y += 44 + rand() * 8, row++) {
    for (let x = -30 + (row % 2) * 24 + rand() * 14; x < W; ) {
      const w = 38 + rand() * 26;
      const h = 36 + rand() * 10;
      const c = STONES[Math.floor(rand() * STONES.length)]!;
      const g = 140 + rand() * 30;
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = tone(mode, k === 0 ? '#101b19' : c, k === 0 ? 70 : g + k * 14);
        ctx.beginPath();
        ctx.roundRect(x + 1 + k * 1.5, y + 1 + k * 1.5, w - 3 - k * 3, h - 3 - k * 3, 8 - k);
        ctx.fill();
      }
      x += w;
    }
  }
  // Moss and fallen leaves.
  for (let i = 0; i < 46; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 14 + rand() * 26;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, mode === 'c' ? 'rgba(48,96,62,0.55)' : 'rgba(165,165,165,0.55)');
    grad.addColorStop(1, mode === 'c' ? 'rgba(48,96,62,0)' : 'rgba(165,165,165,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = tone(mode, rand() < 0.5 ? '#3d6b4a' : '#7a5b32', 175);
    ctx.beginPath();
    ctx.ellipse(rand() * W, rand() * H, 6, 2.6, rand() * 3, 0, 7);
    ctx.fill();
  }
  // The plunger lane is a worn channel.
  ctx.fillStyle = tone(mode, '#0b1512', 60);
  ctx.fillRect(332, 140, 28, H);
  ctx.restore();
  ctx.lineWidth = 5;
  ctx.strokeStyle = tone(mode, '#35553f', 235);
  field();
  ctx.stroke();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
};

const drawGround: Draw = (ctx, mode) => {
  const rand = seeded(11);
  ctx.fillStyle = tone(mode, '#0a130f', 90);
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = tone(mode, ['#0f1d16', '#12261b', '#0c1812'][i % 3]!, 120);
    for (const dx of [0, -128, 128]) {
      ctx.beginPath();
      ctx.ellipse(rand() * 128 + dx, rand() * 128, 6 + rand() * 6, 2 + rand() * 2.5, rand() * 3, 0, 7);
      ctx.fill();
    }
  }
};

const ellipseShape = (ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number) => (t: number) => {
  ctx.ellipse(cx, cy, Math.max(0.5, rx * (1 - t * 0.7)), Math.max(0.5, ry * (1 - t * 0.7)), 0, 0, 7);
};

/** A ball of polished steel as a dome. */
const drawBall: Draw = (ctx, mode) => {
  dome(ctx, mode, 10, '#59666f', '#d8e4ea', ellipseShape(ctx, 16, 16, 15, 15));
};

const drawCap: Draw = (ctx, mode) => {
  dome(ctx, mode, 9, '#7a6a5a', '#ffffff', ellipseShape(ctx, 32, 32, 30, 30));
  ctx.strokeStyle = tone(mode, '#2a2018', 40);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(32, 32, 31, 0, 7);
  ctx.stroke();
};

/** A flipper: a petal tapering from a fat pivot to a narrow tip, as stacked capsules. */
const drawFlipper: Draw = (ctx, mode) => {
  const s = 3;
  ctx.scale(s, s);
  const y = FLIP_THICK / 2;
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    ctx.fillStyle = tone(mode, mix('#a67c4a', '#f6e3b0', t), 30 + 225 * Math.sqrt(t));
    for (let k = 0; k <= 24; k++) {
      const u = k / 24;
      const r = (9 - 4 * u) * (1 - t * 0.75);
      ctx.beginPath();
      ctx.arc(FLIP_PAD + u * FLIPPER_LEN, y, Math.max(0.4, r), 0, 7);
      ctx.fill();
    }
  }
};
const drawTarget: Draw = (ctx, mode) => {
  ctx.scale(3, 3);
  dome(ctx, mode, 6, '#8a5a8f', '#f0c8f5', (t) => ctx.roundRect(1 + t * 3, 1 + t * 3, 12 - t * 6, 24 - t * 6, 4));
};

/** Every texture once; the texture manager is shared by both scenes and any restart. */
export function buildTextures(scene: Phaser.Scene): void {
  const tx = scene.textures;
  if (tx.exists('mp-table')) return;
  const lit = (key: string, w: number, h: number, draw: Draw, strength: number): void => {
    const [colour, normal] = litPair(w, h, draw, strength);
    tx.addCanvas(key, colour)?.setDataSource(normal);
  };
  const plain = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): void => {
    const c = canvas(w, h);
    draw(c.getContext('2d')!);
    tx.addCanvas(key, c);
  };
  const full = (W + TABLE.pad * 2) * TABLE.scale;
  lit('mp-table', full, (H + TABLE.pad * 2) * TABLE.scale, drawTable, 2.2);
  lit('mp-ball', 32, 32, drawBall, 3);
  lit('mp-cap', 64, 64, drawCap, 3);
  lit('mp-flipper', (FLIPPER_LEN + FLIP_PAD * 2) * 3, FLIP_THICK * 3, drawFlipper, 3);
  lit('mp-target', 42, 78, drawTarget, 3);
  plain('mp-ground', 128, 128, (c) => drawGround(c, 'c'));
  tx.addCanvas('mp-dust', dot(16, 'rgba(255,236,170,1)'));
  tx.addCanvas('mp-spark', dot(24, 'rgba(255,255,255,1)'));
  plain('mp-spinner', 80, 12, (c) => {
    c.fillStyle = '#f4d58a';
    c.beginPath();
    c.roundRect(0, 0, 80, 12, 6);
    c.fill();
    c.fillStyle = '#fff6d6';
    c.fillRect(8, 3, 64, 3);
  });
  plain('mp-lamp', 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, '#fff3c4');
    g.addColorStop(0.55, '#ffbf5e');
    g.addColorStop(1, '#a8601f');
    c.fillStyle = g;
    c.beginPath();
    c.arc(32, 32, 28, 0, 7);
    c.fill();
    c.strokeStyle = '#3a2a18';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(32, 4);
    c.lineTo(32, 60);
    c.moveTo(4, 32);
    c.lineTo(60, 32);
    c.stroke();
    c.beginPath();
    c.arc(32, 32, 28, 0, 7);
    c.stroke();
  });
  plain('mp-moth', 48, 32, (c) => {
    c.fillStyle = '#efe6d2';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(24 + s * 11, 12, 11, 8, s * 0.5, 0, 7);
      c.ellipse(24 + s * 8, 22, 8, 6, -s * 0.4, 0, 7);
      c.fill();
    }
    c.fillStyle = '#6b5a45';
    c.beginPath();
    c.ellipse(24, 17, 2.4, 9, 0, 0, 7);
    c.fill();
  });
  plain('mp-plunger', 44, 120, (c) => {
    c.strokeStyle = '#9aa6ad';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(8, 40);
    for (let i = 0; i < 6; i++) c.lineTo(i % 2 ? 8 : 36, 40 + (i + 1) * 13);
    c.stroke();
    c.fillStyle = '#c9b27a';
    c.beginPath();
    c.roundRect(2, 0, 40, 34, 8);
    c.fill();
    c.fillStyle = '#7d6a3a';
    c.fillRect(6, 24, 32, 5);
  });
}
