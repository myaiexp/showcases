// Hedgerow's garden pieces drawn in code: grass, plots, hedge, vegetable patch, bolts, sparks and HUD icons
import type * as Phaser from 'phaser';
import { disc, fill, oval, tex } from './textures.ts';

/** A small seeded random, so the grass looks the same every round. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grass(c: CanvasRenderingContext2D): void {
  const r = rng(7);
  fill(c, '#5c9a45', () => c.rect(0, 0, 256, 256));
  for (let i = 0; i < 70; i++) {
    const x = r() * 256;
    const y = r() * 256;
    const rad = 14 + r() * 26;
    const col = ['rgba(120,184,84,0.28)', 'rgba(60,118,50,0.25)', 'rgba(150,200,96,0.2)'][i % 3]!;
    // Wrapped copies keep the tile seamless.
    for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) disc(c, x + dx, y + dy, rad, col);
  }
  c.strokeStyle = 'rgba(40,96,40,0.35)';
  c.lineWidth = 1.2;
  for (let i = 0; i < 260; i++) {
    const x = r() * 256;
    const y = r() * 256;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 4);
    c.stroke();
  }
}

function plot(c: CanvasRenderingContext2D): void {
  oval(c, 48, 50, 40, 36, 'rgba(30,40,12,0.3)');
  disc(c, 48, 47, 38, '#d8cba3');
  disc(c, 48, 47, 33, '#7a5232');
  disc(c, 48, 47, 29, '#8c6038');
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    oval(c, 48 + Math.cos(a) * 35.5, 47 + Math.sin(a) * 35.5, 4.5, 3.4, i % 2 ? '#c9bc92' : '#e6dcb8', a + Math.PI / 2);
  }
  c.strokeStyle = 'rgba(60,36,16,0.45)';
  c.lineWidth = 1.4;
  for (const y of [38, 47, 56]) {
    c.beginPath();
    c.moveTo(30, y);
    c.lineTo(66, y);
    c.stroke();
  }
}

function hedge(c: CanvasRenderingContext2D): void {
  const r = rng(11);
  fill(c, '#1f4a22', () => c.rect(0, 0, 64, 64));
  for (let i = 0; i < 26; i++) {
    const col = ['#2c6a2e', '#357a35', '#265a28', '#3f8a3a'][i % 4]!;
    disc(c, r() * 64, r() * 64, 9 + r() * 9, col);
  }
  for (let i = 0; i < 40; i++) disc(c, r() * 64, r() * 64, 1.4, 'rgba(180,230,120,0.5)');
}

function patch(c: CanvasRenderingContext2D): void {
  oval(c, 68, 66, 62, 56, 'rgba(30,40,12,0.3)');
  fill(c, '#6b4527', () => c.roundRect(8, 8, 120, 108, 16));
  fill(c, '#8a5c34', () => c.roundRect(14, 14, 108, 96, 12));
  for (const y of [32, 62, 92]) {
    for (let x = 30; x < 112; x += 22) {
      disc(c, x, y, 9.5, '#2e7a33');
      disc(c, x - 2, y - 2, 6.5, '#4aa046');
      if ((x + y) % 3 === 0) disc(c, x + 2, y + 1, 2.4, '#ff8a3c');
    }
  }
}

function bolt(c: CanvasRenderingContext2D): void {
  fill(c, '#fff3c4', () => {
    c.moveTo(0, 1);
    c.lineTo(11, 4);
    c.lineTo(0, 7);
  });
  fill(c, '#e8a84a', () => c.rect(0, 3, 4, 2));
}

function moth(c: CanvasRenderingContext2D): void {
  oval(c, 5, 6, 5, 3.6, '#ffb3d1', 0.5);
  oval(c, 5, 12, 5, 3.6, '#ffb3d1', -0.5);
  oval(c, 9, 9, 1.2, 4, '#3a2438');
}

function icons(scene: Phaser.Scene): void {
  tex(scene, 'hr-heart', 24, 22, (c) => {
    fill(c, '#ff5f78', () => {
      c.moveTo(12, 21);
      c.bezierCurveTo(-4, 10, 4, -2, 12, 6);
      c.bezierCurveTo(20, -2, 28, 10, 12, 21);
    });
    oval(c, 7, 7, 2.6, 1.6, 'rgba(255,255,255,0.55)', -0.6);
  });
  tex(scene, 'hr-seed', 20, 24, (c) => {
    fill(c, '#e8a020', () => {
      c.moveTo(10, 23);
      c.bezierCurveTo(-4, 14, 4, 4, 10, 1);
      c.bezierCurveTo(16, 4, 24, 14, 10, 23);
    });
    fill(c, '#ffd166', () => c.ellipse(8, 11, 2.6, 6, 0.2, 0, Math.PI * 2));
  });
  tex(scene, 'hr-bolt', 12, 8, bolt);
  tex(scene, 'hr-spark', 8, 8, (c) => disc(c, 4, 4, 3.6, '#ffffff'));
  tex(scene, 'hr-bloom', 8, 8, (c) => {
    for (let i = 0; i < 5; i++) oval(c, 4 + Math.cos(i * 1.256) * 2, 4 + Math.sin(i * 1.256) * 2, 1.9, 1.9, '#ffffff');
    disc(c, 4, 4, 1.3, '#ffd23a');
  });
  tex(scene, 'hr-moth', 14, 18, moth);
  tex(scene, 'hr-ring', 128, 128, (c) => {
    c.strokeStyle = '#ffffff';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(64, 64, 60, 0, Math.PI * 2);
    c.stroke();
  }, 2);
}

export function makeWorldTextures(scene: Phaser.Scene): void {
  tex(scene, 'hr-grass', 256, 256, grass, 2);
  tex(scene, 'hr-plot', 96, 96, plot);
  tex(scene, 'hr-hedge', 64, 64, hedge, 2);
  tex(scene, 'hr-patch', 136, 124, patch, 2);
  icons(scene);
}
