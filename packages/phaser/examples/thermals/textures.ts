// Thermals textures drawn in code: glider, lantern, glow, column, ridges, stars
import type * as Phaser from 'phaser';

export const GLIDER_W = 84;
export const RIDGE_W = 1024;
export const RIDGE_H = 300;
export const STAR_TILE = 512;

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

function paint(scene: Phaser.Scene, key: string, w: number, h: number, draw: Draw): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  draw(tex.getContext(), w, h);
  tex.refresh();
}

const hashf = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawGlider(c: CanvasRenderingContext2D): void {
  const nose = { x: 82, y: 17 };
  // Far wing, behind the fold: shadowed paper.
  c.fillStyle = '#d7b9a0';
  c.beginPath();
  c.moveTo(nose.x, nose.y);
  c.lineTo(10, 3);
  c.lineTo(30, 16);
  c.closePath();
  c.fill();
  // Body keel.
  c.fillStyle = '#f2e4d2';
  c.beginPath();
  c.moveTo(nose.x, nose.y);
  c.lineTo(4, 11);
  c.lineTo(7, 28);
  c.lineTo(34, 21);
  c.closePath();
  c.fill();
  // Near wing, lit by the sunset.
  c.fillStyle = '#fff6ea';
  c.beginPath();
  c.moveTo(nose.x, nose.y);
  c.lineTo(4, 11);
  c.lineTo(36, 17);
  c.closePath();
  c.fill();
  // Tail fin tipped in coral, and the fold lines.
  c.fillStyle = '#e8715a';
  c.beginPath();
  c.moveTo(4, 11);
  c.lineTo(7, 28);
  c.lineTo(15, 25);
  c.lineTo(11, 12);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(122,84,70,0.7)';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(nose.x, nose.y);
  c.lineTo(36, 17);
  c.lineTo(4, 11);
  c.moveTo(nose.x, nose.y);
  c.lineTo(34, 21);
  c.lineTo(7, 28);
  c.stroke();
}

function drawLantern(c: CanvasRenderingContext2D): void {
  c.strokeStyle = 'rgba(80,40,20,0.8)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(16, 0);
  c.lineTo(16, 6);
  c.stroke();
  const body = c.createRadialGradient(16, 24, 2, 16, 24, 16);
  body.addColorStop(0, '#fff2b0');
  body.addColorStop(0.55, '#ffb347');
  body.addColorStop(1, '#e8602e');
  c.fillStyle = body;
  c.beginPath();
  c.ellipse(16, 24, 12.5, 15, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(150,50,20,0.55)';
  c.lineWidth = 1;
  for (const rx of [4.5, 9]) {
    c.beginPath();
    c.ellipse(16, 24, rx, 15, 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.fillStyle = '#6b3320';
  c.fillRect(9, 6, 14, 4);
  c.fillRect(10, 38, 12, 3);
}

function drawGlow(c: CanvasRenderingContext2D, w: number, h: number): void {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

function drawColumn(c: CanvasRenderingContext2D, w: number, h: number): void {
  const across = c.createLinearGradient(0, 0, w, 0);
  across.addColorStop(0, 'rgba(255,255,255,0)');
  across.addColorStop(0.5, 'rgba(255,255,255,1)');
  across.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = across;
  c.fillRect(0, 0, w, h);
  // Fade the top away so the column dissolves where the lift ends.
  c.globalCompositeOperation = 'destination-in';
  const up = c.createLinearGradient(0, 0, 0, h);
  up.addColorStop(0, 'rgba(0,0,0,0)');
  up.addColorStop(0.3, 'rgba(0,0,0,1)');
  up.addColorStop(1, 'rgba(0,0,0,0.5)');
  c.fillStyle = up;
  c.fillRect(0, 0, w, h);
}

/** A seamless ridge line: integer harmonics over the tile width, solid below. */
function drawRidge(c: CanvasRenderingContext2D, w: number, h: number, top: string, bottom: string, seed: number, amp: number): void {
  const fill = c.createLinearGradient(0, 0, 0, h);
  fill.addColorStop(0, top);
  fill.addColorStop(0.5, bottom);
  fill.addColorStop(1, bottom);
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(0, h);
  for (let x = 0; x <= w; x += 4) {
    let y = h * 0.42;
    for (const k of [2, 3, 5, 8, 13]) y += Math.sin((x / w) * Math.PI * 2 * k + hashf(seed + k) * 6.28) * (amp / (k * 0.55));
    c.lineTo(x, y);
  }
  c.lineTo(w, h);
  c.closePath();
  c.fill();
}

function drawStars(c: CanvasRenderingContext2D, w: number, h: number): void {
  for (let i = 0; i < 120; i++) {
    const x = hashf(i * 3 + 1) * w;
    const y = hashf(i * 3 + 2) * h;
    const r = 0.8 + hashf(i * 3 + 3) * 1.3;
    c.fillStyle = `rgba(255,${240 + Math.round(hashf(i) * 15)},${215 + Math.round(hashf(i + 9) * 40)},${0.55 + hashf(i + 5) * 0.45})`;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
}

/** Alpha 1 at the top easing to 0 at the bottom: masks the cloud layer's lower edge away. */
function drawFade(c: CanvasRenderingContext2D, w: number, h: number): void {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.85)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

export function makeTextures(scene: Phaser.Scene): void {
  paint(scene, 'th-glider', GLIDER_W, 32, drawGlider);
  paint(scene, 'th-lantern', 32, 42, drawLantern);
  paint(scene, 'th-glow', 96, 96, drawGlow);
  paint(scene, 'th-column', 64, 256, drawColumn);
  paint(scene, 'th-ridge-far', RIDGE_W, RIDGE_H, (c, w, h) => drawRidge(c, w, h, '#c28aa4', '#a77795', 3, 34));
  paint(scene, 'th-ridge-mid', RIDGE_W, RIDGE_H, (c, w, h) => drawRidge(c, w, h, '#8b5d86', '#6e4d78', 11, 30));
  paint(scene, 'th-stars', STAR_TILE, STAR_TILE, drawStars);
  paint(scene, 'th-fade', 4, 128, drawFade);
  paint(scene, 'th-dot', 12, 12, drawGlow);
}
