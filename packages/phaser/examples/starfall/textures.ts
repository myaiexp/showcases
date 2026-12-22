// Starfall's textures, drawn in code: spark atlas, comet, rings, stars, turret
import type * as Phaser from 'phaser';
import { seeded } from '@/random.ts';

/** Colours of the four spark frames (s0..s3). */
export const SPARK_COLORS = ['#ff6a5c', '#ffc24a', '#ff4fb0', '#9b7bff'];
export const FRAME = 64;

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;

/** A new canvas texture, drawn by `draw` and uploaded. */
function canvasTexture(scene: Phaser.Scene, key: string, w: number, h: number, draw: Draw): Phaser.Textures.CanvasTexture {
  const tex = scene.textures.createCanvas(key, w, h)!;
  draw(tex.getContext(), w, h);
  tex.refresh();
  return tex;
}

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, stops: [number, string][]): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

export function makeTextures(scene: Phaser.Scene): void {
  // The spark atlas: one image, four frames. A white-hot core (radius 10 of 32) inside a coloured halo.
  const atlas = canvasTexture(scene, 'sparks', FRAME * 4, FRAME, (c) => {
    SPARK_COLORS.forEach((col, i) => {
      const x = i * FRAME + FRAME / 2;
      glow(c, x, FRAME / 2, FRAME / 2, [
        [0, '#ffffff'],
        [0.2, '#ffffff'],
        [0.32, col],
        [0.5, `${col}38`],
        [1, `${col}00`],
      ]);
    });
  });
  SPARK_COLORS.forEach((_, i) => atlas.add(`s${i}`, 0, i * FRAME, 0, FRAME, FRAME));

  canvasTexture(scene, 'comet', 128, 128, (c) => {
    glow(c, 64, 64, 64, [
      [0, '#ffffff'],
      [0.16, '#ffffff'],
      [0.24, '#c9fbff'],
      [0.4, 'rgba(111,227,255,0.5)'],
      [1, 'rgba(111,227,255,0)'],
    ]);
  });

  // The graze ring: a thin circle that brightens when a spark passes through it.
  canvasTexture(scene, 'ring', 128, 128, (c) => {
    c.strokeStyle = 'rgba(175,246,255,0.9)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(64, 64, 60, 0, Math.PI * 2);
    c.stroke();
  });

  canvasTexture(scene, 'dot', 32, 32, (c) => {
    glow(c, 16, 16, 16, [
      [0, '#ffffff'],
      [0.3, 'rgba(255,255,255,0.8)'],
      [1, 'rgba(255,255,255,0)'],
    ]);
  });

  // A turret: a four-pointed star with a halo, shown while an emitter fires.
  canvasTexture(scene, 'turret', 96, 96, (c) => {
    glow(c, 48, 48, 48, [
      [0, 'rgba(255,255,255,0.9)'],
      [0.25, 'rgba(255,255,255,0.35)'],
      [1, 'rgba(255,255,255,0)'],
    ]);
    c.fillStyle = '#ffffff';
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const r = i % 2 === 0 ? 30 : 7;
      c[i === 0 ? 'moveTo' : 'lineTo'](48 + Math.cos(a) * r, 48 + Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
  });

  // Two star tiles for the parallax backdrop; a clear 2 px border keeps tile edges from drawing lines.
  const star = (key: string, count: number, size: number, seed: number): void => {
    canvasTexture(scene, key, 256, 256, (c) => {
      const r = seeded(seed);
      for (let i = 0; i < count; i++) {
        const x = 4 + r() * 248;
        const y = 4 + r() * 248;
        const a = 0.25 + r() * 0.65;
        const s = size * (0.6 + r() * 0.9);
        c.fillStyle = r() < 0.2 ? `rgba(255,214,170,${a})` : r() < 0.4 ? `rgba(170,200,255,${a})` : `rgba(255,255,255,${a})`;
        c.beginPath();
        c.arc(x, y, s, 0, Math.PI * 2);
        c.fill();
      }
    });
  };
  star('stars-far', 70, 0.9, 11);
  star('stars-near', 22, 1.5, 29);

  canvasTexture(scene, 'nebula', 256, 256, (c) => {
    glow(c, 128, 128, 128, [
      [0, 'rgba(255,255,255,0.5)'],
      [0.5, 'rgba(255,255,255,0.16)'],
      [1, 'rgba(255,255,255,0)'],
    ]);
  });
}
