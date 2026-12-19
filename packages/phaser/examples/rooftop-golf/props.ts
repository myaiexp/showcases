// Rooftop Golf props drawn in code: walls, flag, fan, vent cover, blade, the city below
import type * as Phaser from 'phaser';
import type { Layout } from './layout.ts';
import { TILE } from './layout.ts';
import { PAL, hash, paint, type Ctx } from './textures.ts';

export const WALL_PREFIX = 'rg-walls-';

/** The raised walls of one hole as a single picture (the shadow filter needs a game object that is only walls). */
export function bakeWalls(scene: Phaser.Scene, l: Layout): string {
  const key = WALL_PREFIX + l.hole.name;
  paint(scene, key, l.cols * TILE, l.rows * TILE, (ctx) => {
    const wall = (c: number, r: number): boolean => l.at(c, r) === '#';
    for (let r = 0; r < l.rows; r++) {
      for (let c = 0; c < l.cols; c++) {
        if (!wall(c, r)) continue;
        const x = c * TILE;
        const y = r * TILE;
        ctx.fillStyle = PAL.concrete;
        ctx.fillRect(x, y, TILE, TILE);
        for (let k = 0; k < 10; k++) {
          ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(120,110,90,0.25)';
          ctx.fillRect(x + hash(c * 31 + r, k) * 60, y + hash(c, k + r * 17) * 60, 3, 3);
        }
        if (!wall(c, r + 1)) {
          ctx.fillStyle = PAL.lip;
          ctx.fillRect(x, y + TILE - 14, TILE, 14);
          ctx.fillStyle = 'rgba(40,36,30,0.5)';
          ctx.fillRect(x, y + TILE - 4, TILE, 4);
        }
        if (!wall(c, r - 1)) {
          ctx.fillStyle = '#f3efe4';
          ctx.fillRect(x, y, TILE, 4);
        }
        if (!wall(c - 1, r)) {
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.fillRect(x, y, 3, TILE);
        }
        if (!wall(c + 1, r)) {
          ctx.fillStyle = 'rgba(70,64,52,0.4)';
          ctx.fillRect(x + TILE - 3, y, 3, TILE);
        }
      }
    }
  });
  return key;
}

const disc = (ctx: Ctx, x: number, y: number, r: number, fill: string): void => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};

/** Pole and pennant, the pole's foot at the bottom left (origin 16/96, 190/200). */
export const FLAG = { key: 'rg-flag', w: 96, h: 200, ox: 16 / 96, oy: 190 / 200 } as const;

export function makeProps(scene: Phaser.Scene): void {
  paint(scene, FLAG.key, FLAG.w, FLAG.h, (ctx) => {
    ctx.fillStyle = '#f4f1e6';
    ctx.fillRect(13, 14, 6, 178);
    disc(ctx, 16, 12, 7, PAL.gold);
    ctx.fillStyle = PAL.pink;
    ctx.beginPath();
    ctx.moveTo(19, 22);
    ctx.lineTo(88, 44);
    ctx.lineTo(19, 76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(19, 22);
    ctx.lineTo(88, 44);
    ctx.lineTo(19, 40);
    ctx.closePath();
    ctx.fill();
  });
  paint(scene, 'rg-fan', 128, 128, (ctx) => {
    ctx.translate(64, 64);
    for (let k = 0; k < 4; k++) {
      ctx.rotate(Math.PI / 2);
      const g = ctx.createLinearGradient(0, 0, 0, -58);
      g.addColorStop(0, 'rgba(160,240,255,0.85)');
      g.addColorStop(1, 'rgba(160,240,255,0.25)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.quadraticCurveTo(-30, -40, -14, -58);
      ctx.quadraticCurveTo(14, -52, 8, -8);
      ctx.closePath();
      ctx.fill();
    }
    disc(ctx, 0, 0, 12, '#1d3a44');
    disc(ctx, 0, 0, 6, PAL.teal);
  });
  paint(scene, 'rg-vent', 80, 256, (ctx) => {
    ctx.fillStyle = '#6f7d8b';
    ctx.fillRect(0, 0, 80, 256);
    ctx.fillStyle = '#a7b3bf';
    ctx.fillRect(6, 6, 68, 244);
    for (let y = 22; y < 240; y += 18) {
      ctx.fillStyle = '#56626e';
      ctx.fillRect(14, y, 52, 7);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(14, y - 2, 52, 2);
    }
    ctx.strokeStyle = PAL.pink;
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, 74, 250);
    for (const [x, y] of [[14, 14], [66, 14], [14, 242], [66, 242]] as const) disc(ctx, x, y, 4, '#3d4650');
  });
  paint(scene, 'rg-blade', 400, 64, (ctx) => {
    ctx.fillStyle = PAL.pink;
    ctx.beginPath();
    ctx.roundRect(0, 8, 400, 48, 22);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let x = 24; x < 380; x += 56) ctx.fillRect(x, 8, 24, 48);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 40, 400, 16);
    disc(ctx, 200, 32, 26, PAL.gold);
    disc(ctx, 200, 32, 11, '#3a2a10');
  });
  paint(scene, 'rg-city', 512, 512, (ctx) => {
    ctx.fillStyle = PAL.night;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#1b2140';
    for (const p of [0, 256]) {
      ctx.fillRect(p - 12, 0, 24, 512);
      ctx.fillRect(0, p - 12, 512, 24);
    }
    ctx.fillStyle = '#c9c36a';
    for (let k = 0; k < 14; k++) ctx.fillRect(hash(4, k) * 512, k % 2 ? 250 : 6, 7, 3);
    for (let b = 0; b < 4; b++) {
      for (let q = 0; q < 4; q++) {
        const x = (b % 2) * 256 + 22 + (q % 2) * 106;
        const y = Math.floor(b / 2) * 256 + 22 + Math.floor(q / 2) * 106;
        const tone = 18 + Math.floor(hash(b, q) * 16);
        ctx.fillStyle = `rgb(${tone},${tone + 5},${tone + 24})`;
        ctx.fillRect(x, y, 98, 98);
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(x, y, 98, 5);
        for (let w = 0; w < 9; w++) {
          ctx.fillStyle = hash(b * 4 + q, w) > 0.45 ? 'rgba(255,214,120,0.55)' : 'rgba(120,200,255,0.3)';
          ctx.fillRect(x + 12 + (w % 3) * 30, y + 14 + Math.floor(w / 3) * 28, 12, 7);
        }
        if (hash(q, b + 9) > 0.55) {
          ctx.strokeStyle = hash(q, b) > 0.5 ? 'rgba(255,95,162,0.55)' : 'rgba(53,224,200,0.5)';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 1.5, y + 1.5, 95, 95);
        }
      }
    }
  });
}
