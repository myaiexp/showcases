// Hedgerow's sprites drawn in code: the three defenders at three levels, and the three beetles
import type * as Phaser from 'phaser';
import { KINDS, type Kind } from './defenders.ts';
import type { BugKind } from './waves.ts';

/** Canvas pixels per world unit for sprites, so they stay crisp when the camera zooms in. */
export const K = 3;
export const DEF_SIZE = 84;
type Ctx = CanvasRenderingContext2D;

/** Makes a canvas texture `w` × `h` world units, drawn in world units by `draw`. */
export function tex(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void, k = K): void {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, Math.ceil(w * k), Math.ceil(h * k));
  if (!t) return;
  const c = t.getContext();
  c.scale(k, k);
  draw(c);
  t.refresh();
}

export const fill = (c: Ctx, col: string, f: () => void): void => {
  c.fillStyle = col;
  c.beginPath();
  f();
  c.fill();
};
export const disc = (c: Ctx, x: number, y: number, r: number, col: string): void => fill(c, col, () => c.arc(x, y, r, 0, Math.PI * 2));
export const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, col: string, rot = 0): void =>
  fill(c, col, () => c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2));

function shadow(c: Ctx, r = 30): void {
  oval(c, 42, 56, r, r * 0.45, 'rgba(20,34,12,0.35)');
}

function thorn(c: Ctx, level: number): void {
  shadow(c, 28);
  for (const [x, y, r, col] of [[42, 46, 24, '#2f6a2e'], [30, 40, 16, '#3a7d36'], [54, 40, 16, '#3a7d36'], [42, 32, 15, '#4a9142']] as const) disc(c, x, y, r, col);
  const n = [7, 10, 14][level]!;
  const len = [10, 13, 16][level]!;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3;
    const bx = 42 + Math.cos(a) * 21;
    const by = 40 + Math.sin(a) * 19;
    fill(c, '#e9e2b8', () => {
      c.moveTo(bx - Math.sin(a) * 3.2, by + Math.cos(a) * 3.2);
      c.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
      c.lineTo(bx + Math.sin(a) * 3.2, by - Math.cos(a) * 3.2);
    });
  }
  const berries = [0, 3, 6][level]!;
  for (let i = 0; i < berries; i++) {
    const a = i * 2.4 + 0.5;
    disc(c, 42 + Math.cos(a) * 11, 40 + Math.sin(a) * 9, 3.4, '#e0445a');
    disc(c, 41 + Math.cos(a) * 11, 39 + Math.sin(a) * 9, 1.1, '#ffb3bd');
  }
  if (level === 2) for (const [x, y] of [[42, 24], [58, 34], [26, 34]] as const) disc(c, x, y, 3.2, '#fff4b0');
}

function honey(c: Ctx, level: number): void {
  shadow(c, 24);
  oval(c, 42, 50, 22, 20, '#a85f2c');
  oval(c, 42, 48, 21, 19, '#c9803c');
  oval(c, 34, 42, 6, 10, 'rgba(255,230,180,0.35)');
  fill(c, '#8a4a22', () => c.rect(24, 52, 36, 5));
  oval(c, 42, 31, 17, 7, '#8a4a22');
  oval(c, 42, 30, 15, 5.5, level > 0 ? '#ffc93a' : '#f2b632');
  oval(c, 38, 28.5, 5, 1.8, 'rgba(255,255,255,0.55)');
  const drips = [1, 2, 3][level]!;
  for (let i = 0; i < drips; i++) {
    const x = 32 + i * 10;
    fill(c, '#f2b632', () => {
      c.rect(x - 2, 30, 4, 8 + i * 2);
      c.arc(x, 38 + i * 2, 2.6, 0, Math.PI * 2);
    });
  }
  for (let i = 0; i < level; i++) bee(c, 62 - i * 38, 22 + i * 6);
  if (level === 2) {
    c.strokeStyle = 'rgba(255,214,90,0.7)';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(42, 46, 30, 26, 0, 0, Math.PI * 2);
    c.stroke();
  }
}

function bee(c: Ctx, x: number, y: number): void {
  oval(c, x - 3, y - 4, 4, 2.6, 'rgba(255,255,255,0.8)', -0.5);
  oval(c, x + 3, y - 4, 4, 2.6, 'rgba(255,255,255,0.8)', 0.5);
  oval(c, x, y, 5, 3.6, '#ffd23a');
  fill(c, '#3b2a14', () => c.rect(x - 1.6, y - 3.4, 1.8, 6.8));
}

function gust(c: Ctx, level: number): void {
  shadow(c, 22);
  fill(c, '#3f8a3a', () => c.rect(40, 42, 4, 18));
  oval(c, 33, 54, 8, 3, '#4a9d44', -0.5);
  oval(c, 51, 50, 8, 3, '#4a9d44', 0.5);
  const petals = [4, 6, 8][level]!;
  for (const layer of level === 2 ? [1, 0] : [0]) {
    const n = layer ? petals : petals;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (layer ? Math.PI / n : 0);
      const l = layer ? 17 : 21;
      oval(c, 42 + Math.cos(a) * l * 0.62, 34 + Math.sin(a) * l * 0.62, l * 0.55, 6, layer ? '#d9ecff' : level ? '#b8a8ff' : '#bfe3ff', a);
    }
  }
  disc(c, 42, 34, 6, level === 2 ? '#fff4b0' : '#ffe27a');
  if (level > 0) {
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(42, 34, 27, -0.4, 1.0);
    c.moveTo(42 + Math.cos(Math.PI + 0.3) * 27, 34 + Math.sin(Math.PI + 0.3) * 27);
    c.arc(42, 34, 27, Math.PI + 0.3, Math.PI + 1.7);
    c.stroke();
  }
}

const DRAW: Record<Kind, (c: Ctx, level: number) => void> = { thorn, honey, gust };
export const defKey = (kind: Kind, level: number): string => `hr-${kind}-${level}`;

function bug(c: Ctx, kind: BugKind): void {
  const legs = kind === 'dash' ? 11 : 13;
  c.strokeStyle = '#1b1710';
  c.lineWidth = 1.7;
  c.lineCap = 'round';
  for (const s of [-1, 1]) for (const dx of [-5, 0, 5]) {
    c.beginPath();
    c.moveTo(18 + dx, 15 + s * 4);
    c.lineTo(18 + dx + 2, 15 + s * legs);
    c.stroke();
  }
  if (kind === 'leaf') {
    oval(c, 17, 15, 12, 9.5, '#16645c');
    oval(c, 17, 15, 11, 8.5, '#27a08a');
    oval(c, 15, 11, 6, 2.6, 'rgba(255,255,255,0.35)');
    fill(c, '#0f4a44', () => c.rect(10, 14.4, 16, 1.4));
    for (const [x, y] of [[13, 11], [20, 11], [13, 19], [21, 19]] as const) disc(c, x, y, 1.7, '#ffd23a');
    disc(c, 29.5, 15, 4.4, '#10332f');
  } else if (kind === 'armour') {
    oval(c, 17, 15, 15, 12.5, '#2b2740');
    oval(c, 17, 15, 14, 11.5, '#5b5680');
    for (const x of [8, 14, 20, 26]) fill(c, '#8f8ab8', () => c.rect(x, 5, 2.4, 20));
    oval(c, 15, 9, 8, 2.6, 'rgba(255,255,255,0.4)');
    disc(c, 31.5, 15, 5.2, '#201d31');
    fill(c, '#c9c4e6', () => {
      c.moveTo(34, 11);
      c.lineTo(41, 8);
      c.lineTo(36, 14);
    });
    fill(c, '#c9c4e6', () => {
      c.moveTo(34, 19);
      c.lineTo(41, 22);
      c.lineTo(36, 16);
    });
  } else {
    oval(c, 16, 15, 11, 6.4, '#a8340f');
    oval(c, 16, 15, 10, 5.6, '#ee6a2c');
    fill(c, '#ffd09a', () => c.rect(8, 14.4, 16, 1.4));
    oval(c, 14, 12.5, 5, 1.6, 'rgba(255,255,255,0.4)');
    disc(c, 26.5, 15, 3.4, '#4a1608');
  }
  c.strokeStyle = '#1b1710';
  c.lineWidth = 1.1;
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(kind === 'armour' ? 35 : 31, 15 + s * 2);
    c.quadraticCurveTo(kind === 'armour' ? 40 : 36, 15 + s * 6, kind === 'armour' ? 42 : 38, 15 + s * 4);
    c.stroke();
  }
}

export const bugKey = (kind: BugKind): string => `hr-bug-${kind}`;
/** Size of each beetle texture in world units (drawn facing +x), and its body radius. */
export const BUG_SIZE: Record<BugKind, { w: number; h: number; r: number }> = {
  leaf: { w: 40, h: 30, r: 11 },
  armour: { w: 44, h: 30, r: 14 },
  dash: { w: 40, h: 30, r: 9 },
};

export function makeCreatures(scene: Phaser.Scene): void {
  for (const kind of KINDS) for (let level = 0; level < 3; level++) tex(scene, defKey(kind, level), DEF_SIZE, DEF_SIZE, (c) => DRAW[kind](c, level));
  for (const kind of Object.keys(BUG_SIZE) as BugKind[]) tex(scene, bugKey(kind), BUG_SIZE[kind].w, BUG_SIZE[kind].h, (c) => bug(c, kind));
}
