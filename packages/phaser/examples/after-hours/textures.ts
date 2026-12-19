// After Hours textures drawn in code: the lit marble and wall sheet with its normals, props, figures
import type * as Phaser from 'phaser';
import { normalCanvas } from '../../shared/game/normals.ts';

export const TILE = 32;
export const TILE_KEY = 'ah-tiles';
export const T_FLOOR_A = 0;
export const T_FLOOR_B = 1;
export const T_WALL = 2;

export const PALETTE = {
  bg: 0x0d0c18,
  ambient: 0x1b1f33,
  flash: 0xffe2a0,
  cam: 0xff6b6b,
  lamp: 0xffb561,
  sky: 0x9ad8ff,
  brass: 0xe0b45a,
  ink: 0x120f1d,
  panel: 0x15122a,
  line: 0x5a4d86,
  red: 0xff5d6c,
};

type Ctx = CanvasRenderingContext2D;

function canvasOf(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Three tiles (two marble floors, a panelled wall): colour sheet and the normal map of its height. */
function tileSheet(): [HTMLCanvasElement, HTMLCanvasElement] {
  const [col, c] = canvasOf(TILE * 3, TILE);
  const [hei, h] = canvasOf(TILE * 3, TILE);
  const rand = rng(41);
  const grey = (v: number): string => `rgb(${v},${v},${v})`;
  for (let i = 0; i < 3; i++) {
    const x = i * TILE;
    if (i < 2) {
      c.fillStyle = i === 0 ? '#8a8cab' : '#7b7da0';
      c.fillRect(x, 0, TILE, TILE);
      // Marble veins.
      for (let v = 0; v < 5; v++) {
        c.strokeStyle = `rgba(${i ? '60,62,96' : '200,204,232'},${0.16 + rand() * 0.14})`;
        c.lineWidth = 0.7 + rand();
        c.beginPath();
        const y0 = rand() * TILE;
        c.moveTo(x, y0);
        c.bezierCurveTo(x + 10, y0 + rand() * 12 - 6, x + 20, y0 + rand() * 12 - 6, x + TILE, y0 + rand() * 10 - 5);
        c.stroke();
      }
      // Bevel and grout.
      c.fillStyle = 'rgba(255,255,255,0.18)';
      c.fillRect(x + 1, 1, TILE - 2, 2);
      c.fillRect(x + 1, 1, 2, TILE - 2);
      c.fillStyle = 'rgba(10,8,30,0.35)';
      c.fillRect(x + 1, TILE - 3, TILE - 2, 2);
      c.fillRect(x + TILE - 3, 1, 2, TILE - 2);
      c.fillStyle = '#26243c';
      c.fillRect(x, 0, TILE, 1);
      c.fillRect(x, 0, 1, TILE);
      h.fillStyle = grey(110);
      h.fillRect(x, 0, TILE, TILE);
      h.fillStyle = grey(150);
      h.fillRect(x + 2, 2, TILE - 4, TILE - 4);
      h.fillStyle = grey(138);
      h.fillRect(x + 4, 4, TILE - 8, TILE - 8);
      h.fillStyle = grey(40);
      h.fillRect(x, 0, TILE, 1);
      h.fillRect(x, 0, 1, TILE);
    } else {
      c.fillStyle = '#2f2848';
      c.fillRect(x, 0, TILE, TILE);
      const g = c.createLinearGradient(x, 0, x, TILE);
      g.addColorStop(0, '#5a4c82');
      g.addColorStop(0.5, '#3a3157');
      g.addColorStop(1, '#241e3a');
      c.fillStyle = g;
      c.fillRect(x + 1, 1, TILE - 2, TILE - 2);
      // Brass rail and rivets.
      c.fillStyle = '#d2a64f';
      c.fillRect(x + 1, 13, TILE - 2, 3);
      c.fillStyle = '#7a5c22';
      c.fillRect(x + 1, 16, TILE - 2, 1);
      c.fillStyle = '#f2d58a';
      for (const rx of [5, 16, 27]) c.fillRect(x + rx, 14, 2, 1);
      c.fillStyle = 'rgba(255,255,255,0.14)';
      c.fillRect(x + 1, 1, TILE - 2, 2);
      c.fillStyle = 'rgba(0,0,0,0.3)';
      c.fillRect(x + 1, TILE - 3, TILE - 2, 2);
      h.fillStyle = grey(190);
      h.fillRect(x, 0, TILE, TILE);
      h.fillStyle = grey(230);
      h.fillRect(x + 2, 2, TILE - 4, TILE - 4);
      h.fillStyle = grey(250);
      h.fillRect(x + 1, 12, TILE - 2, 5);
      h.fillStyle = grey(120);
      h.fillRect(x, 0, TILE, 1);
      h.fillRect(x, TILE - 1, TILE, 1);
    }
  }
  return [col, normalCanvas(hei, 2.2)];
}

function sprite(w: number, h: number, draw: (c: Ctx) => void): HTMLCanvasElement {
  const [cv, c] = canvasOf(w, h);
  draw(c);
  return cv;
}

function disc(c: Ctx, x: number, y: number, r: number, fill: string, stroke?: string, lw = 1.5): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.lineWidth = lw;
    c.strokeStyle = stroke;
    c.stroke();
  }
}

/** The thief seen from above, facing right: dark shoulders, hood, a cyan scarf. */
function drawThief(c: Ctx): void {
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath();
  c.ellipse(15, 17, 11, 9, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1d2133';
  c.strokeStyle = '#5ee6e0';
  c.lineWidth = 1.6;
  c.beginPath();
  c.ellipse(13, 14, 8, 11, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#5b4a2c';
  c.fillRect(3, 9, 5, 10);
  disc(c, 17, 14, 6.5, '#2c3250', '#5ee6e0', 1.4);
  c.fillStyle = '#5ee6e0';
  c.fillRect(20, 11, 3, 6);
  c.fillStyle = '#0c0f1a';
  c.fillRect(21, 12, 2, 1.5);
  c.fillRect(21, 15, 2, 1.5);
}

/** A guard seen from above, facing right, torch held out front. */
function drawGuard(c: Ctx): void {
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath();
  c.ellipse(16, 18, 12, 10, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#2a4a8f';
  c.strokeStyle = '#a7c0ff';
  c.lineWidth = 1.4;
  c.beginPath();
  c.ellipse(14, 15, 8.5, 12, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#ffe9a8';
  c.fillRect(22, 18, 7, 4);
  c.fillStyle = '#fff8dc';
  c.fillRect(28, 18, 2, 4);
  disc(c, 15, 15, 6.5, '#e9e2c9', '#8a7f56', 1.2);
  c.fillStyle = '#1b2d5e';
  c.fillRect(17, 12, 5, 7);
}

function drawCamera(c: Ctx): void {
  c.fillStyle = '#3a1218';
  c.strokeStyle = '#ff8c8c';
  c.lineWidth = 1.6;
  c.beginPath();
  c.roundRect(3, 6, 18, 14, 4);
  c.fill();
  c.stroke();
  c.fillStyle = '#1a0608';
  c.fillRect(19, 9, 5, 8);
  disc(c, 24, 13, 2.6, '#ff3f4f');
  disc(c, 8, 13, 2, '#ff8c8c');
}

/** A framed painting on a plinth, glinting gold. */
function drawArt(c: Ctx): void {
  c.fillStyle = 'rgba(0,0,0,0.4)';
  c.fillRect(6, 8, 22, 22);
  c.fillStyle = '#e0b45a';
  c.fillRect(4, 4, 22, 22);
  c.fillStyle = '#7a5518';
  c.fillRect(6, 6, 18, 18);
  const g = c.createLinearGradient(7, 7, 23, 23);
  g.addColorStop(0, '#ff9e5e');
  g.addColorStop(0.5, '#e0527a');
  g.addColorStop(1, '#3d4fd6');
  c.fillStyle = g;
  c.fillRect(7, 7, 16, 16);
  disc(c, 15, 14, 4, 'rgba(255,240,200,0.9)');
  c.fillStyle = 'rgba(30,20,70,0.55)';
  c.beginPath();
  c.moveTo(7, 23);
  c.lineTo(14, 16);
  c.lineTo(23, 23);
  c.fill();
  c.fillStyle = '#fff3c4';
  c.fillRect(5, 5, 4, 1.5);
  c.fillRect(5, 5, 1.5, 4);
}

function drawRing(c: Ctx): void {
  const g = c.createRadialGradient(24, 24, 10, 24, 24, 23);
  g.addColorStop(0, 'rgba(255,214,120,0)');
  g.addColorStop(0.7, 'rgba(255,214,120,0.55)');
  g.addColorStop(1, 'rgba(255,214,120,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 48, 48);
}

function drawSky(c: Ctx): void {
  c.fillStyle = '#1b2a4a';
  c.fillRect(1, 1, 30, 30);
  const g = c.createLinearGradient(0, 0, 32, 32);
  g.addColorStop(0, '#dff4ff');
  g.addColorStop(1, '#6db8f2');
  c.fillStyle = g;
  for (const [x, y] of [[4, 4], [17, 4], [4, 17], [17, 17]] as const) c.fillRect(x, y, 11, 11);
  c.fillStyle = 'rgba(255,255,255,0.8)';
  c.fillRect(5, 5, 6, 1.5);
  c.fillRect(18, 5, 6, 1.5);
}

function drawLamp(c: Ctx): void {
  disc(c, 12, 12, 9, 'rgba(255,200,120,0.25)');
  disc(c, 12, 12, 5.5, '#7a5518', '#e0b45a', 1.4);
  disc(c, 12, 12, 3, '#fff0c0');
}

function drawGround(c: Ctx): void {
  const rand = rng(7);
  c.fillStyle = '#17142a';
  c.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 140; i++) {
    const v = 28 + Math.floor(rand() * 26);
    c.fillStyle = `rgba(${v},${v - 4},${v + 22},${0.25 + rand() * 0.3})`;
    c.fillRect(Math.floor(rand() * 64), Math.floor(rand() * 64), 2, 2);
  }
  c.strokeStyle = 'rgba(70,62,110,0.35)';
  c.strokeRect(0.5, 0.5, 63, 63);
}

/** A soft round spark for the capture burst. */
function drawSpark(c: Ctx): void {
  const g = c.createRadialGradient(8, 8, 0, 8, 8, 8);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 16, 16);
}

export function buildTextures(scene: Phaser.Scene): void {
  const tx = scene.textures;
  for (const k of ['ah-thief', 'ah-guard', 'ah-cam', 'ah-art', 'ah-ring', 'ah-sky', 'ah-lamp', 'ah-ground', 'ah-spark', TILE_KEY]) {
    if (tx.exists(k)) tx.remove(k);
  }
  const [colour, normal] = tileSheet();
  tx.addCanvas(TILE_KEY, colour)?.setDataSource(normal);
  tx.addCanvas('ah-thief', sprite(32, 28, drawThief));
  tx.addCanvas('ah-guard', sprite(32, 30, drawGuard));
  tx.addCanvas('ah-cam', sprite(28, 26, drawCamera));
  tx.addCanvas('ah-art', sprite(32, 32, drawArt));
  tx.addCanvas('ah-ring', sprite(48, 48, drawRing));
  tx.addCanvas('ah-sky', sprite(32, 32, drawSky));
  tx.addCanvas('ah-lamp', sprite(24, 24, drawLamp));
  tx.addCanvas('ah-ground', sprite(64, 64, drawGround));
  tx.addCanvas('ah-spark', sprite(16, 16, drawSpark));
}
