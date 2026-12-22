// Gravel Rally textures: floor, canopies, car, gate and brushes, drawn in code
import type * as Phaser from 'phaser';
import { seeded } from '@/random.ts';
import { HALF } from './track.ts';

export const TREE_FRAMES = 6;
const TREE = 132;

function canvas(scene: Phaser.Scene, key: string, w: number, h: number): CanvasRenderingContext2D {
  const tex = scene.textures.createCanvas(key, w, h);
  return tex!.getContext();
}

function refresh(scene: Phaser.Scene, key: string): void {
  (scene.textures.get(key) as Phaser.Textures.CanvasTexture).refresh();
}

function floor(scene: Phaser.Scene): void {
  const S = 256;
  const g = canvas(scene, 'gr-floor', S, S);
  const r = seeded(11);
  g.fillStyle = '#2b3622';
  g.fillRect(0, 0, S, S);
  const tones = ['#33402a', '#263020', '#3a3a28', '#2f3b27', '#40402c'];
  // Blotches of moss and leaf litter, repeated across the edges so the tile joins up.
  for (let i = 0; i < 160; i++) {
    const x = r() * S;
    const y = r() * S;
    const rad = 6 + r() * 22;
    g.fillStyle = tones[Math.floor(r() * tones.length)]!;
    g.globalAlpha = 0.25 + r() * 0.3;
    for (const dx of [-S, 0, S]) {
      for (const dy of [-S, 0, S]) {
        g.beginPath();
        g.ellipse(x + dx, y + dy, rad, rad * (0.5 + r() * 0.5), r() * 3, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 420; i++) {
    g.fillStyle = r() < 0.5 ? 'rgba(14,20,10,0.5)' : 'rgba(142,128,70,0.35)';
    g.fillRect(Math.floor(r() * S), Math.floor(r() * S), 2, 1 + Math.floor(r() * 2));
  }
  refresh(scene, 'gr-floor');
}

/** A sheet of canopies seen from above: pines, a spruce and a gold larch. Frames t0..t5. */
function trees(scene: Phaser.Scene): void {
  const tex = scene.textures.createCanvas('gr-trees', TREE * TREE_FRAMES, TREE)!;
  const g = tex.getContext();
  const r = seeded(29);
  const looks = [
    { rad: 40, dark: '#173a2b', mid: '#24573d', light: '#3f8057' },
    { rad: 50, dark: '#143325', mid: '#215239', light: '#397650' },
    { rad: 34, dark: '#1b3d2a', mid: '#2c6141', light: '#4a8b5c' },
    { rad: 56, dark: '#12301f', mid: '#1c4a32', light: '#2f6a47' },
    { rad: 44, dark: '#8a4e1c', mid: '#c4812a', light: '#efb94f' },
    { rad: 38, dark: '#3a2a1c', mid: '#6a4a26', light: '#9a7340' },
  ];
  looks.forEach((l, f) => {
    const cx = f * TREE + TREE / 2 - 6;
    const cy = TREE / 2 - 8;
    g.fillStyle = 'rgba(4,8,4,0.34)';
    g.beginPath();
    g.ellipse(cx + 14, cy + 18, l.rad * 1.02, l.rad * 0.92, 0, 0, Math.PI * 2);
    g.fill();
    // Clumps: a ring of dark lobes, then lighter ones toward the light (top left).
    for (const [shade, shrink, shift] of [[l.dark, 1, 0], [l.mid, 0.74, -0.1], [l.light, 0.46, -0.22]] as const) {
      g.fillStyle = shade;
      const lobes = 7;
      for (let i = 0; i < lobes; i++) {
        const a = (i / lobes) * Math.PI * 2 + r() * 0.5;
        const d = l.rad * 0.5 * shrink;
        g.beginPath();
        g.arc(cx + Math.cos(a) * d + shift * l.rad, cy + Math.sin(a) * d + shift * l.rad, l.rad * 0.52 * shrink, 0, Math.PI * 2);
        g.fill();
      }
      g.beginPath();
      g.arc(cx + shift * l.rad, cy + shift * l.rad, l.rad * 0.55 * shrink, 0, Math.PI * 2);
      g.fill();
    }
  });
  for (let f = 0; f < TREE_FRAMES; f++) tex.add(`t${f}`, 0, f * TREE, 0, TREE, TREE);
  tex.refresh();
}

/** The car faces +x. Body, glass, stripes and rear wheels; the front wheels are separate sprites. */
function car(scene: Phaser.Scene): void {
  const g = canvas(scene, 'gr-car', 56, 32);
  g.translate(28, 16);
  const rr = (x: number, y: number, w: number, h: number, rad: number, fill: string): void => {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x, y, w, h, rad);
    g.fill();
  };
  rr(-24, -12, 12, 6, 3, '#111'); // rear wheels
  rr(-24, 6, 12, 6, 3, '#111');
  rr(-26, -10.5, 52, 21, 8, '#c92a22');
  rr(-26, -10.5, 52, 21, 8, 'rgba(255,255,255,0.0)');
  rr(-24, -9, 48, 18, 7, '#e8392f');
  rr(-8, -9, 16, 18, 0, '#f4f1ea'); // roof panel
  g.fillStyle = '#f4f1ea';
  g.fillRect(8, -2.5, 15, 5); // bonnet stripe
  g.fillRect(-23, -2.5, 9, 5);
  rr(8, -7, 6, 14, 3, '#1b2733'); // windscreen
  rr(-13, -7, 5, 14, 2, '#1b2733'); // rear window
  rr(21, -8, 3, 4, 1, '#ffe9a8'); // lamps
  rr(21, 4, 3, 4, 1, '#ffe9a8');
  rr(-25, -8, 2, 3, 1, '#7a1410');
  rr(-25, 5, 2, 3, 1, '#7a1410');
  refresh(scene, 'gr-car');
}

function small(scene: Phaser.Scene): void {
  let g = canvas(scene, 'gr-wheel', 12, 7);
  g.fillStyle = '#111';
  g.beginPath();
  g.roundRect(0, 0, 12, 7, 3);
  g.fill();
  refresh(scene, 'gr-wheel');
  g = canvas(scene, 'gr-shadow', 72, 40);
  const grad = g.createRadialGradient(36, 20, 4, 36, 20, 34);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 72, 40);
  refresh(scene, 'gr-shadow');
  g = canvas(scene, 'gr-dot', 16, 16);
  const dot = g.createRadialGradient(8, 8, 0, 8, 8, 8);
  dot.addColorStop(0, 'rgba(255,255,255,1)');
  dot.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = dot;
  g.fillRect(0, 0, 16, 16);
  refresh(scene, 'gr-dot');
  g = canvas(scene, 'gr-skid', 8, 4);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 8, 4);
  refresh(scene, 'gr-skid');
}

/** The next gate: two striped posts and a faint banner across the road. */
function gate(scene: Phaser.Scene): void {
  const w = (HALF + 16) * 2;
  const g = canvas(scene, 'gr-gate', w, 40);
  const banner = g.createLinearGradient(0, 0, 0, 40);
  banner.addColorStop(0, 'rgba(255,214,74,0)');
  banner.addColorStop(0.5, 'rgba(255,214,74,0.4)');
  banner.addColorStop(1, 'rgba(255,214,74,0)');
  g.fillStyle = banner;
  g.fillRect(14, 0, w - 28, 40);
  for (const x of [11, w - 11]) {
    g.fillStyle = '#ffd64a';
    g.beginPath();
    g.arc(x, 20, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#1b1d22';
    g.beginPath();
    g.arc(x, 20, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffd64a';
    g.beginPath();
    g.arc(x, 20, 2.5, 0, Math.PI * 2);
    g.fill();
  }
  refresh(scene, 'gr-gate');
}

/** Every texture the game uses; a second mount in the same page reuses nothing (keys are per game). */
export function makeTextures(scene: Phaser.Scene): void {
  floor(scene);
  trees(scene);
  car(scene);
  small(scene);
  gate(scene);
}
