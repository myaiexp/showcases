// Lantern Caves rock: the autotiled tile sheet with its normal map, the lit back wall, the palette
import type * as Phaser from 'phaser';
import { normalCanvas } from '../../shared/game/normals.ts';
import { TILE } from './rules.ts';
import { buildSprites, canvasOf } from './sprites.ts';

export const SHEET_KEY = 'lc-tiles';
export const WALL_KEY = 'lc-wall';
/** Frames 0..15 are rock by which neighbours are open (N 1, E 2, S 4, W 8); this one is the ledge. */
export const LEDGE_TILE = 16;
const FRAMES = 17;
const MARGIN = 1;
const SPACING = 2;

export const PALETTE = {
  bg: 0x05060b,
  ambient: 0x1d2438,
  lantern: 0xffb45a,
  ink: 0x0b0e18,
  panel: 0x10152a,
  line: 0x46557d,
  amber: 0xffc457,
  oil: 0xffb347,
  crystals: [0x59e3ff, 0xff6fd0, 0xa6ff6b, 0xa488ff],
  lift: 0x7dffc2,
  red: 0xff5d6c,
};

export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const grey = (v: number): string => `rgb(${v},${v},${v})`;

/** One rock tile: colour and height, silhouette rounded where two open sides meet. */
function rockTile(mask: number, rand: () => number): [HTMLCanvasElement, HTMLCanvasElement] {
  const [col, c] = canvasOf(TILE, TILE);
  const [hei, h] = canvasOf(TILE, TILE);
  const n = !!(mask & 1);
  const e = !!(mask & 2);
  const s = !!(mask & 4);
  const w = !!(mask & 8);
  const r = 9;
  const radii = [n && w ? r : 0, n && e ? r : 0, s && e ? r : 0, s && w ? r : 0];
  for (const ctx of [c, h]) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, TILE, TILE, radii);
    ctx.clip();
  }
  const g = c.createLinearGradient(0, 0, 0, TILE);
  g.addColorStop(0, '#444f6c');
  g.addColorStop(1, '#2a3047');
  c.fillStyle = g;
  c.fillRect(0, 0, TILE, TILE);
  h.fillStyle = grey(150);
  h.fillRect(0, 0, TILE, TILE);
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(rand() * TILE);
    const y = Math.floor(rand() * TILE);
    const sz = 1 + Math.floor(rand() * 3);
    const light = rand() < 0.5;
    c.fillStyle = light ? `rgba(160,176,214,${0.1 + rand() * 0.14})` : `rgba(8,10,22,${0.16 + rand() * 0.2})`;
    c.fillRect(x, y, sz, sz);
    h.fillStyle = grey(light ? 168 + Math.floor(rand() * 40) : 108 + Math.floor(rand() * 30));
    h.fillRect(x, y, sz, sz);
  }
  c.strokeStyle = 'rgba(10,12,26,0.35)';
  c.lineWidth = 1;
  for (let i = 0; i < 2; i++) {
    const y = 5 + rand() * 14;
    c.beginPath();
    c.moveTo(0, y);
    c.bezierCurveTo(8, y + rand() * 6 - 3, 16, y + rand() * 6 - 3, TILE, y + rand() * 4 - 2);
    c.stroke();
  }
  const bevel = (open: boolean, x0: number, y0: number, x1: number, y1: number, rim: string, depth: number): void => {
    if (!open) return;
    const lg = c.createLinearGradient(x0, y0, x1, y1);
    lg.addColorStop(0, rim);
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = lg;
    c.fillRect(0, 0, TILE, TILE);
    const hg = h.createLinearGradient(x0, y0, x1, y1);
    hg.addColorStop(0, grey(depth));
    hg.addColorStop(1, grey(150));
    h.globalCompositeOperation = 'darken';
    h.fillStyle = hg;
    h.fillRect(0, 0, TILE, TILE);
    h.globalCompositeOperation = 'source-over';
  };
  bevel(n, 0, 0, 0, 5, 'rgba(176,190,224,0.8)', 50);
  bevel(e, TILE, 0, TILE - 4, 0, 'rgba(120,134,172,0.55)', 66);
  bevel(w, 0, 0, 4, 0, 'rgba(120,134,172,0.55)', 66);
  bevel(s, 0, TILE, 0, TILE - 5, 'rgba(16,18,34,0.85)', 40);
  if (n) {
    for (let i = 0; i < 3; i++) {
      c.fillStyle = `rgba(70,160,130,${0.35 + rand() * 0.3})`;
      c.fillRect(Math.floor(rand() * 20) + 1, 0, 2 + Math.floor(rand() * 4), 2);
    }
  }
  c.restore();
  h.restore();
  return [col, hei];
}

/** The one-way ledge: a slab at the top of its tile. */
function ledgeTile(): [HTMLCanvasElement, HTMLCanvasElement] {
  const [col, c] = canvasOf(TILE, TILE);
  const [hei, h] = canvasOf(TILE, TILE);
  const g = c.createLinearGradient(0, 0, 0, 9);
  g.addColorStop(0, '#c4d0ea');
  g.addColorStop(0.35, '#7d8aab');
  g.addColorStop(1, '#3d4663');
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(0, 0, TILE, 9, 3);
  c.fill();
  c.fillStyle = 'rgba(10,12,26,0.4)';
  c.fillRect(2, 7, TILE - 4, 2);
  h.beginPath();
  h.roundRect(0, 0, TILE, 9, 3);
  h.fillStyle = grey(210);
  h.fill();
  h.fillStyle = grey(120);
  h.fillRect(0, 6, TILE, 3);
  return [col, hei];
}

function tileSheet(): [HTMLCanvasElement, HTMLCanvasElement] {
  const step = TILE + SPACING;
  const size = MARGIN * 2 + FRAMES * TILE + (FRAMES - 1) * SPACING;
  const [col, c] = canvasOf(size, TILE + MARGIN * 2);
  const [hei, h] = canvasOf(size, TILE + MARGIN * 2);
  const rand = rng(23);
  for (let k = 0; k < FRAMES; k++) {
    const [tc, th] = k === LEDGE_TILE ? ledgeTile() : rockTile(k, rand);
    const x = MARGIN + k * step;
    // A one pixel extrusion all round stops neighbouring frames bleeding in at fractional zoom.
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx || dy) {
          c.drawImage(tc, x + dx, MARGIN + dy);
          h.drawImage(th, x + dx, MARGIN + dy);
        }
      }
    }
    c.drawImage(tc, x, MARGIN);
    h.drawImage(th, x, MARGIN);
  }
  return [col, normalCanvas(hei, 2.4)];
}

/** Dark blobby cave wall that repeats, with a height map so the lantern rakes across it. */
function wallSheet(): [HTMLCanvasElement, HTMLCanvasElement] {
  const size = 96;
  const [col, c] = canvasOf(size, size);
  const [hei, h] = canvasOf(size, size);
  const rand = rng(77);
  c.fillStyle = '#10152a';
  c.fillRect(0, 0, size, size);
  h.fillStyle = grey(130);
  h.fillRect(0, 0, size, size);
  for (let i = 0; i < 38; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 5 + rand() * 13;
    const light = rand() < 0.5;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const gc = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        gc.addColorStop(0, light ? 'rgba(70,84,128,0.4)' : 'rgba(4,6,14,0.5)');
        gc.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = gc;
        c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
        const gh = h.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        gh.addColorStop(0, light ? 'rgba(230,230,230,0.55)' : 'rgba(30,30,30,0.6)');
        gh.addColorStop(1, 'rgba(128,128,128,0)');
        h.fillStyle = gh;
        h.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
      }
    }
  }
  return [col, normalCanvas(hei, 1.6)];
}

/** Draws every Lantern Caves texture into the texture manager (again on a scene restart). */
export function buildTextures(scene: Phaser.Scene): void {
  const tx = scene.textures;
  for (const k of [SHEET_KEY, WALL_KEY]) if (tx.exists(k)) tx.remove(k);
  const [sheet, sheetNormal] = tileSheet();
  tx.addCanvas(SHEET_KEY, sheet)?.setDataSource(sheetNormal);
  const [wall, wallNormal] = wallSheet();
  tx.addCanvas(WALL_KEY, wall)?.setDataSource(wallNormal);
  buildSprites(scene);
}

export const tilesetArgs = { margin: MARGIN, spacing: SPACING };
