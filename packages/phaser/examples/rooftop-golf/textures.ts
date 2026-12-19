// Rooftop Golf textures drawn in code: tileset, ball, cup, flag, particles
import type * as Phaser from 'phaser';
import { TILE } from './layout.ts';

export const TILE_KEY = 'rg-tiles';
/** One tileset cell is the tile plus a 1px extruded border on each side, so zoomed tiles show no seams. */
export const CELL = TILE + 2;
export const BALL_R = 21;
export const CUP_R = 32;

export const PAL = {
  turfA: '#2b8458',
  turfB: '#2f8d5e',
  sand: '#e6cc92',
  water: '#38a3dc',
  concrete: '#d9d3c3',
  lip: '#9b9585',
  pink: '#ff5fa2',
  teal: '#35e0c8',
  gold: '#ffd23f',
  night: '#0b0e1b',
} as const;

/** Tileset indices. */
export const T = { turfA: 0, turfB: 1, sand: 2, water: 3, up: 4, right: 5, down: 6, left: 7, fanR: 8, fanL: 9, fanU: 10, fanD: 11, tee: 12, chA: 13, chB: 14 } as const;
const COUNT = 15;

const SLOPE_T: Record<string, number> = { '^': T.up, '>': T.right, v: T.down, '<': T.left };
const FAN_T: Record<string, number> = { R: T.fanR, L: T.fanL, U: T.fanU, D: T.fanD };

/** Which tileset tile a map character shows (turf checks follow the tile's parity). */
export function tileIndex(ch: string, c: number, r: number): number {
  if (ch === ',') return T.sand;
  if (ch === '~') return T.water;
  if (ch === 'T') return T.tee;
  if (ch === 'a') return T.chA;
  if (ch === 'b') return T.chB;
  if (ch === '#') return T.turfA;
  if (ch === ' ') return -1;
  return SLOPE_T[ch] ?? FAN_T[ch] ?? ((c + r) % 2 === 0 ? T.turfA : T.turfB);
}

export const hash = (a: number, b = 0): number => {
  let h = Math.imul(a + 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 12)) >>> 0) / 4294967296;
};

export type Ctx = CanvasRenderingContext2D;

/** Creates a canvas texture once and lets `draw` paint it. */
export function paint(scene: Phaser.Scene, key: string, w: number, h: number, draw: (ctx: Ctx) => void): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  draw(tex.getContext());
  tex.refresh();
}

function rot(ctx: Ctx, angle: number): void {
  ctx.translate(TILE / 2, TILE / 2);
  ctx.rotate(angle);
}

function chevrons(ctx: Ctx, color: string, width: number): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const x of [-16, 8]) {
    ctx.beginPath();
    ctx.moveTo(x, -14);
    ctx.lineTo(x + 14, 0);
    ctx.lineTo(x, 14);
    ctx.stroke();
  }
}

const ANGLE: Record<number, number> = { [T.right]: 0, [T.down]: Math.PI / 2, [T.left]: Math.PI, [T.up]: -Math.PI / 2 };

function drawTile(ctx: Ctx, i: number): void {
  const base = i === T.turfB ? PAL.turfB : i === T.sand ? PAL.sand : i === T.water ? PAL.water : PAL.turfA;
  const ox = i * CELL;
  ctx.fillStyle = i >= T.fanR && i <= T.fanD ? '#25444d' : base;
  ctx.fillRect(ox, 0, CELL, CELL);
  ctx.save();
  ctx.translate(ox + 1, 1);
  ctx.beginPath();
  ctx.rect(0, 0, TILE, TILE);
  ctx.clip();
  if (i === T.turfA || i === T.turfB || i >= T.tee) {
    for (let k = 0; k < 16; k++) {
      ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,40,20,0.12)';
      ctx.fillRect(hash(i, k) * 60, hash(i, k + 40) * 60, 3, 3);
    }
  }
  if (i === T.sand) {
    for (let k = 0; k < 46; k++) {
      ctx.fillStyle = k % 2 ? 'rgba(150,110,50,0.35)' : 'rgba(255,248,220,0.5)';
      ctx.fillRect(hash(7, k) * 62, hash(9, k) * 62, 2, 2);
    }
    ctx.strokeStyle = 'rgba(150,110,50,0.22)';
    ctx.lineWidth = 2;
    for (const y of [18, 40]) {
      ctx.beginPath();
      ctx.moveTo(4, y);
      ctx.quadraticCurveTo(32, y - 8, 60, y);
      ctx.stroke();
    }
  } else if (i === T.water) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const [x, y] of [[8, 16], [30, 38], [14, 52]] as const) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 10, y - 7, x + 22, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, 0, TILE, 5);
  } else if (i >= T.up && i <= T.left) {
    ctx.save();
    rot(ctx, ANGLE[i]!);
    const g = ctx.createLinearGradient(-32, 0, 32, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.16)');
    g.addColorStop(1, 'rgba(0,30,20,0.3)');
    ctx.fillStyle = g;
    ctx.fillRect(-32, -32, TILE, TILE);
    chevrons(ctx, 'rgba(255,255,255,0.7)', 6);
    ctx.restore();
  } else if (i >= T.fanR && i <= T.fanD) {
    ctx.save();
    rot(ctx, ANGLE[i - 4]!);
    ctx.strokeStyle = 'rgba(160,200,210,0.28)';
    ctx.lineWidth = 3;
    for (let y = -28; y <= 28; y += 8) {
      ctx.beginPath();
      ctx.moveTo(-32, y);
      ctx.lineTo(32, y);
      ctx.stroke();
    }
    chevrons(ctx, 'rgba(127,233,255,0.75)', 5);
    ctx.restore();
  } else if (i === T.tee) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(32, 32, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (i === T.chA || i === T.chB) {
    const ring = i === T.chA ? PAL.pink : PAL.teal;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.arc(34, 36, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b9633f';
    ctx.beginPath();
    ctx.arc(32, 32, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ring;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#150b10';
    ctx.beginPath();
    ctx.arc(32, 32, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function radial(ctx: Ctx, size: number, stops: [number, string][]): void {
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [t, c] of stops) g.addColorStop(t, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
}

/** Tileset, ball, soft shadow, particle dot, cup. */
export function makeTextures(scene: Phaser.Scene): void {
  paint(scene, TILE_KEY, CELL * COUNT, CELL, (ctx) => {
    for (let i = 0; i < COUNT; i++) drawTile(ctx, i);
  });
  paint(scene, 'rg-ball', 108, 108, (ctx) => {
    ctx.beginPath();
    ctx.arc(54, 54, 50, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(40, 38, 4, 54, 54, 52);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.7, '#e7edf3');
    g.addColorStop(1, '#a9b6c4');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.fillStyle = 'rgba(120,140,160,0.35)';
    for (let k = 0; k < 14; k++) {
      const a = hash(3, k) * Math.PI * 2;
      const d = 12 + hash(5, k) * 30;
      ctx.beginPath();
      ctx.arc(54 + Math.cos(a) * d, 54 + Math.sin(a) * d, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  paint(scene, 'rg-blob', 128, 128, (ctx) => radial(ctx, 128, [[0, 'rgba(0,0,0,0.5)'], [0.6, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0)']]));
  paint(scene, 'rg-dot', 24, 24, (ctx) => radial(ctx, 24, [[0, 'rgba(255,255,255,1)'], [0.55, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]));
  paint(scene, 'rg-cup', 128, 128, (ctx) => {
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 54);
    g.addColorStop(0, '#000000');
    g.addColorStop(0.8, '#14100f');
    g.addColorStop(1, '#3a2c26');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.fill();
  });
}
