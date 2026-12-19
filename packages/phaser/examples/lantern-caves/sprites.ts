// Lantern Caves sprites drawn in code: miner, crystals, lamp, bats, lift, glows and particles
import type * as Phaser from 'phaser';
type Ctx = CanvasRenderingContext2D;

export function canvasOf(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
}

const CRYSTAL_FILLS = [
  ['#c9faff', '#59e3ff', '#1c7f9e'],
  ['#ffd2f0', '#ff6fd0', '#992f7c'],
  ['#e6ffcf', '#a6ff6b', '#4a9a2a'],
  ['#e2d8ff', '#a488ff', '#4c3a9c'],
] as const;

function sprite(w: number, h: number, draw: (c: Ctx) => void): HTMLCanvasElement {
  const [cv, c] = canvasOf(w, h);
  draw(c);
  return cv;
}

function disc(c: Ctx, x: number, y: number, r: number, fill: string): void {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function poly(c: Ctx, pts: number[][], fill: string | CanvasGradient, stroke?: string): void {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x!, y!) : c.moveTo(x!, y!)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1;
    c.stroke();
  }
}

/** The miner facing right, hard hat with a headlamp, a pack, a lantern in hand. */
function drawMiner(c: Ctx): void {
  c.fillStyle = '#2a2f45';
  c.fillRect(7, 24, 4, 5);
  c.fillRect(12, 24, 4, 5);
  c.fillStyle = '#11141f';
  c.fillRect(7, 27, 5, 2);
  c.fillRect(12, 27, 5, 2);
  c.fillStyle = '#7a5a3a';
  c.beginPath();
  c.roundRect(2, 15, 6, 9, 2);
  c.fill();
  c.fillStyle = '#3c8fa8';
  c.beginPath();
  c.roundRect(5, 14, 12, 11, 3);
  c.fill();
  c.fillStyle = '#d9a441';
  c.fillRect(5, 19, 12, 2);
  c.fillStyle = '#e6b48a';
  c.fillRect(8, 9, 9, 6);
  c.fillStyle = '#1b1f2b';
  c.fillRect(14, 11, 2, 2);
  c.fillStyle = '#f2b53a';
  c.beginPath();
  c.ellipse(11, 8, 7.5, 5, 0, Math.PI, 0);
  c.fill();
  c.fillStyle = '#d98f1d';
  c.fillRect(3, 8, 17, 2.5);
  disc(c, 18.5, 6.5, 2.6, '#fff3c4');
  c.strokeStyle = '#7a4a1a';
  c.lineWidth = 1.2;
  c.beginPath();
  c.arc(21, 19.5, 2.4, Math.PI, 0);
  c.stroke();
  c.fillStyle = '#ffb45a';
  c.beginPath();
  c.roundRect(18.5, 19.5, 5, 7, 1.2);
  c.fill();
  c.fillStyle = '#fff0c0';
  c.fillRect(20, 21, 2, 3);
}

function drawCrystal(c: Ctx, i: number): void {
  const [hi, mid, lo] = CRYSTAL_FILLS[i]!;
  const g = c.createLinearGradient(0, 0, 20, 28);
  g.addColorStop(0, hi);
  g.addColorStop(0.5, mid);
  g.addColorStop(1, lo);
  poly(c, [[10, 1], [16, 9], [14, 26], [6, 26], [4, 9]], g, 'rgba(255,255,255,0.7)');
  poly(c, [[10, 1], [10, 26], [6, 26], [4, 9]], 'rgba(255,255,255,0.2)');
  poly(c, [[3, 14], [7, 10], [8, 27], [2, 27]], mid, 'rgba(255,255,255,0.35)');
  poly(c, [[17, 15], [13, 12], [12, 27], [18, 27]], lo);
  c.fillStyle = 'rgba(255,255,255,0.85)';
  c.fillRect(8, 6, 2, 6);
}

function drawLamp(c: Ctx): void {
  c.fillStyle = '#6a5a48';
  c.fillRect(10, 14, 3, 15);
  c.fillRect(6, 27, 11, 3);
  c.fillStyle = '#3a2f24';
  c.fillRect(8, 2, 7, 3);
  const g = c.createLinearGradient(0, 5, 0, 15);
  g.addColorStop(0, '#fff0c0');
  g.addColorStop(1, '#ff9d3a');
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(6, 5, 11, 10, 2);
  c.fill();
  c.strokeStyle = '#4a3820';
  c.lineWidth = 1.2;
  c.strokeRect(6, 5, 11, 10);
  c.beginPath();
  c.moveTo(11.5, 5);
  c.lineTo(11.5, 15);
  c.stroke();
}

function drawBat(c: Ctx, up: boolean): void {
  const wing = up ? [[17, 11], [3, 1], [8, 9], [1, 6], [8, 13]] : [[17, 11], [3, 19], [8, 13], [1, 16], [8, 11]];
  const mirror = (pts: number[][]): number[][] => pts.map(([x, y]) => [34 - x!, y!]);
  poly(c, wing, '#3a2a55', '#8f6fd6');
  poly(c, mirror(wing), '#3a2a55', '#8f6fd6');
  c.fillStyle = '#251a3a';
  c.beginPath();
  c.ellipse(17, 11, 5, 6.5, 0, 0, Math.PI * 2);
  c.fill();
  poly(c, [[13, 6], [14, 1], [16, 5]], '#251a3a');
  poly(c, [[21, 6], [20, 1], [18, 5]], '#251a3a');
  disc(c, 15, 10, 1.4, '#ff5d6c');
  disc(c, 19, 10, 1.4, '#ff5d6c');
}

function drawLift(c: Ctx): void {
  c.fillStyle = '#2b3350';
  c.fillRect(2, 0, 3, 48);
  c.fillRect(31, 0, 3, 48);
  c.fillRect(2, 0, 32, 4);
  c.fillStyle = '#7d8aa8';
  c.fillRect(0, 42, 36, 6);
  c.fillStyle = '#c4d0ea';
  c.fillRect(0, 42, 36, 2);
  c.strokeStyle = 'rgba(180,196,230,0.5)';
  c.lineWidth = 1;
  for (let x = 9; x < 31; x += 6) {
    c.beginPath();
    c.moveTo(x, 4);
    c.lineTo(x, 42);
    c.stroke();
  }
  disc(c, 18, 9, 3.5, '#ffffff');
}

function radial(size: number, stops: [number, string][]): HTMLCanvasElement {
  return sprite(size, size, (c) => {
    const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [at, col] of stops) g.addColorStop(at, col);
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
  });
}

export function buildSprites(scene: Phaser.Scene): void {
  const tx = scene.textures;
  const add = (key: string, cv: HTMLCanvasElement): void => {
    if (tx.exists(key)) tx.remove(key);
    tx.addCanvas(key, cv);
  };
  add('lc-miner', sprite(26, 30, drawMiner));
  CRYSTAL_FILLS.forEach((_, i) => add(`lc-crystal-${i}`, sprite(20, 28, (c) => drawCrystal(c, i))));
  add('lc-lamp', sprite(22, 31, drawLamp));
  add('lc-bat-0', sprite(34, 20, (c) => drawBat(c, true)));
  add('lc-bat-1', sprite(34, 20, (c) => drawBat(c, false)));
  add('lc-lift', sprite(36, 48, drawLift));
  add('lc-glow', radial(64, [[0, 'rgba(255,255,255,0.9)'], [0.35, 'rgba(255,255,255,0.3)'], [1, 'rgba(255,255,255,0)']]));
  add('lc-dot', radial(10, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]));
  add('lc-drip', sprite(4, 9, (c) => {
    c.fillStyle = 'rgba(170,215,255,0.9)';
    c.beginPath();
    c.ellipse(2, 5.5, 1.6, 3.3, 0, 0, Math.PI * 2);
    c.fill();
  }));
}
