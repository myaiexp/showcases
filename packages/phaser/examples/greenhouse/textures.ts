// Greenhouse textures drawn in code: lit tile sheet, normals, sprites, curtain
import * as Phaser from 'phaser';
import { normalCanvas } from '../../shared/game/normals.ts';

export const TILE = 32;
export const TILE_KEY = 'gh-tiles';
/** Tile indexes in the sheet. */
export const T_FLOOR = 0;
export const T_WALL = 1;
export const T_SUN = 2;

export const PALETTE = {
  bg: 0x0f1f1b,
  ambient: 0xa9b3a4,
  sun: 0xffd98a,
  gold: 0xf6d36b,
  leaf: 0x7fd36a,
  ink: 0x0d1a17,
  panel: 0x10241f,
  line: 0x2e5a4d,
};

function canvasOf(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

/** A small deterministic random, so the grain is the same every boot. */
function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function grain(c: CanvasRenderingContext2D, x: number, y: number, rand: () => number, rgb: string, n: number): void {
  for (let i = 0; i < n; i++) {
    c.fillStyle = `rgba(${rgb},${0.08 + rand() * 0.12})`;
    c.fillRect(x + Math.floor(rand() * TILE), y + Math.floor(rand() * TILE), 1 + Math.floor(rand() * 2), 1);
  }
}

/** The 3-tile sheet (floor, glass wall, sunlit floor) and its normal map from a height sheet. */
function tileSheet(): [HTMLCanvasElement, HTMLCanvasElement] {
  const [col, c] = canvasOf(TILE * 3, TILE);
  const [hei, h] = canvasOf(TILE * 3, TILE);
  const rand = rng(7);
  for (let t = 0; t < 3; t++) {
    const x = t * TILE;
    if (t === T_WALL) {
      c.fillStyle = '#12302c';
      c.fillRect(x, 0, TILE, TILE);
      const pane = c.createLinearGradient(x, 0, x + TILE, TILE);
      pane.addColorStop(0, '#4a8279');
      pane.addColorStop(1, '#27524c');
      c.fillStyle = pane;
      c.fillRect(x + 3, 3, TILE - 6, TILE - 6);
      c.fillStyle = 'rgba(255,255,255,0.16)';
      c.beginPath();
      c.moveTo(x + 6, 5);
      c.lineTo(x + 15, 5);
      c.lineTo(x + 5, 15);
      c.closePath();
      c.fill();
      c.fillStyle = '#0b2321';
      c.fillRect(x + 15, 3, 2, TILE - 6);
      c.fillRect(x + 3, 15, TILE - 6, 2);
      h.fillStyle = '#7a7a7a';
      h.fillRect(x, 0, TILE, TILE);
      h.fillStyle = '#d8d8d8';
      h.fillRect(x + 3, 3, TILE - 6, TILE - 6);
      h.fillStyle = '#9c9c9c';
      h.fillRect(x + 15, 3, 2, TILE - 6);
      h.fillRect(x + 3, 15, TILE - 6, 2);
    } else {
      const sun = t === T_SUN;
      c.fillStyle = sun ? '#d9c689' : '#b9ae92';
      c.fillRect(x, 0, TILE, TILE);
      grain(c, x, 0, rand, sun ? '120,95,40' : '90,80,60', 40);
      c.fillStyle = sun ? '#a89655' : '#8a8068';
      c.fillRect(x, 0, TILE, 1);
      c.fillRect(x, 0, 1, TILE);
      c.fillRect(x, TILE - 1, TILE, 1);
      c.fillRect(x + TILE - 1, 0, 1, TILE);
      c.fillStyle = sun ? 'rgba(255,248,200,0.5)' : 'rgba(255,255,255,0.2)';
      c.fillRect(x + 1, 1, TILE - 2, 1);
      c.fillRect(x + 1, 1, 1, TILE - 2);
      h.fillStyle = '#9a9a9a';
      h.fillRect(x, 0, TILE, TILE);
      h.fillStyle = '#505050';
      h.fillRect(x, 0, TILE, 1);
      h.fillRect(x, 0, 1, TILE);
      h.fillRect(x, TILE - 1, TILE, 1);
      h.fillRect(x + TILE - 1, 0, 1, TILE);
      h.fillStyle = '#b4b4b4';
      h.fillRect(x + 1, 1, TILE - 2, 2);
      if (sun) {
        // A shallow dish where the pot belongs, with a sun-ring around it.
        const glow = c.createRadialGradient(x + 16, 16, 2, x + 16, 16, 15);
        glow.addColorStop(0, 'rgba(255,244,170,0.95)');
        glow.addColorStop(0.7, 'rgba(255,230,140,0.45)');
        glow.addColorStop(1, 'rgba(255,230,140,0)');
        c.fillStyle = glow;
        c.fillRect(x, 0, TILE, TILE);
        c.strokeStyle = 'rgba(150,110,30,0.75)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(x + 16, 16, 11, 0, Math.PI * 2);
        c.stroke();
        const dish = h.createRadialGradient(x + 16, 16, 2, x + 16, 16, 12);
        dish.addColorStop(0, '#5a5a5a');
        dish.addColorStop(1, '#aaaaaa');
        h.fillStyle = dish;
        h.beginPath();
        h.arc(x + 16, 16, 12, 0, Math.PI * 2);
        h.fill();
      }
    }
  }
  return [col, normalCanvas(hei, 2.5)];
}

function sprite(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const [cv, c] = canvasOf(w, h);
  draw(c);
  return cv;
}

const disc = (c: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string): void => {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};

function drawPot(c: CanvasRenderingContext2D): void {
  disc(c, 17, 18, 14, 'rgba(0,0,0,0.28)');
  disc(c, 16, 16, 14, '#8f4426');
  disc(c, 16, 16, 13, '#c9693c');
  disc(c, 15, 15, 11, '#dc7f4d');
  disc(c, 16, 16, 9.5, '#c9693c');
  disc(c, 16, 16, 8, '#33241b');
  for (let i = 0; i < 14; i++) disc(c, 16 + Math.cos(i * 2.4) * (2 + (i % 5)), 16 + Math.sin(i * 2.4) * (2 + (i % 4)), 0.8, '#4d372a');
}

function drawSprout(c: CanvasRenderingContext2D): void {
  c.strokeStyle = '#3f8a3f';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(16, 18);
  c.quadraticCurveTo(16, 12, 16, 8);
  c.stroke();
  const leaf = (angle: number, fill: string): void => {
    c.save();
    c.translate(16, 14);
    c.rotate(angle);
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(7, 0, 8, 3.6, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  };
  leaf(-0.75, '#69c85a');
  leaf(3.9, '#4fae57');
  leaf(-2.4, '#7fd36a');
  disc(c, 16, 9, 3.4, '#f6d36b');
  disc(c, 16, 9, 1.5, '#d58a2c');
}

/** Faces +x: wide cobalt shoulders with a white rim, pale arms forward, a cap with a peak. */
function drawGardener(c: CanvasRenderingContext2D): void {
  const oval = (x: number, y: number, rx: number, ry: number, fill: string): void => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  };
  oval(15, 18, 9, 14, 'rgba(0,0,0,0.3)');
  oval(14, 16, 8.5, 14.5, '#ffffff');
  oval(14, 16, 7, 13, '#1f5fd6');
  oval(12, 11, 3, 6, '#4b8cf5');
  disc(c, 25, 8.5, 3.3, '#ffffff');
  disc(c, 25, 23.5, 3.3, '#ffffff');
  disc(c, 25, 8.5, 2.3, '#ffd2a8');
  disc(c, 25, 23.5, 2.3, '#ffd2a8');
  disc(c, 15, 16, 8, '#ffffff');
  disc(c, 15, 16, 6.8, '#ff2d8a');
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.ellipse(23, 16, 3.2, 5, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#c4126a';
  c.beginPath();
  c.ellipse(23, 16, 2, 4, 0, 0, Math.PI * 2);
  c.fill();
  disc(c, 13, 14, 2, 'rgba(255,255,255,0.5)');
}

/** The wipe's curtain: leafy dark green with diagonal ribs, shown where the level is cut. */
function drawCurtain(c: CanvasRenderingContext2D): void {
  const g = c.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, '#12342b');
  g.addColorStop(1, '#0b1f1a');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  c.strokeStyle = 'rgba(127,211,106,0.10)';
  c.lineWidth = 6;
  for (let i = -256; i < 256; i += 28) {
    c.beginPath();
    c.moveTo(i, 256);
    c.lineTo(i + 256, 0);
    c.stroke();
  }
}

function drawGround(c: CanvasRenderingContext2D): void {
  c.fillStyle = '#10211c';
  c.fillRect(0, 0, 64, 64);
  const rand = rng(11);
  for (let i = 0; i < 70; i++) {
    c.fillStyle = `rgba(80,130,100,${0.05 + rand() * 0.08})`;
    c.fillRect(Math.floor(rand() * 64), Math.floor(rand() * 64), 2, 2);
  }
  c.fillStyle = 'rgba(70,120,95,0.18)';
  c.fillRect(0, 0, 64, 1);
  c.fillRect(0, 0, 1, 64);
}

/** Adds every texture once (the texture manager is shared by both scenes and any restart). */
export function buildTextures(scene: Phaser.Scene): void {
  const tx = scene.textures;
  if (tx.exists(TILE_KEY)) return;
  const [colour, normal] = tileSheet();
  tx.addCanvas(TILE_KEY, colour)?.setDataSource(normal);
  tx.addCanvas('gh-pot', sprite(32, 32, drawPot));
  tx.addCanvas('gh-sprout', sprite(32, 32, drawSprout));
  tx.addCanvas('gh-gardener', sprite(32, 32, drawGardener));
  tx.addCanvas('gh-curtain', sprite(256, 256, drawCurtain));
  tx.addCanvas('gh-ground', sprite(64, 64, drawGround));
  tx.addCanvas(
    'gh-leaf',
    sprite(8, 8, (c) => {
      c.fillStyle = '#9be37d';
      c.beginPath();
      c.ellipse(4, 4, 3.6, 2, 0.7, 0, Math.PI * 2);
      c.fill();
    }),
  );
}
