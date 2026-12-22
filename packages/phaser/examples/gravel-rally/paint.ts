// Gravel Rally paint: road, tarmac and verge drawn once into a RenderTexture
import * as Phaser from 'phaser';
import { seeded } from '@/random.ts';
import { GATES, HALF, isTarmac, type Track } from './track.ts';
import { worldRect } from './trees.ts';

const VERGE_DIRT = 0x56553a;
const VERGE_MOSS = 0x3f5030;
const GRAVEL = 0xb8996a;
const RUT = 0xa08055;
const TARMAC = 0x393d45;

/** The road's surface drawn once into a RenderTexture covering `worldRect`, `scale` texels per px. */
export function paintTrack(scene: Phaser.Scene, t: Track, scale: number): Phaser.GameObjects.RenderTexture {
  const rect = worldRect(t);
  const rt = scene.add.renderTexture(rect.x, rect.y, Math.ceil(rect.width * scale), Math.ceil(rect.height * scale));
  rt.setOrigin(0, 0).setScale(1 / scale);
  const g = scene.add.graphics();
  g.setPosition(-rect.x * scale, -rect.y * scale).setScale(scale);
  const r = seeded(t.seed * 5 + 1);

  const at = (i: number, off: number): [number, number] => {
    const k = ((i % t.n) + t.n) % t.n;
    return [t.x[k]! - Math.sin(t.a[k]!) * off, t.y[k]! + Math.cos(t.a[k]!) * off];
  };
  /** A ribbon of half-width `w` around the line offset by `off`, over samples [from, to). */
  const ribbon = (from: number, to: number, off: number, w: number, color: number, alpha = 1): void => {
    g.fillStyle(color, alpha);
    for (let i = from; i < to; i++) {
      const [ax, ay] = at(i, off - w);
      const [bx, by] = at(i, off + w);
      const [cx, cy] = at(i + 1, off - w);
      const [dx, dy] = at(i + 1, off + w);
      g.fillTriangle(ax, ay, bx, by, cx, cy);
      g.fillTriangle(bx, by, dx, dy, cx, cy);
    }
  };
  const all = (off: number, w: number, color: number, alpha = 1): void => ribbon(0, t.n, off, w, color, alpha);
  const dots = (from: number, to: number, perSample: number, spread: number, colors: number[], size: number): void => {
    for (let i = from; i < to; i++) {
      for (let j = 0; j < perSample; j++) {
        const [x, y] = at(i, (r() * 2 - 1) * spread);
        g.fillStyle(colors[Math.floor(r() * colors.length)]!, 0.35 + r() * 0.4);
        const s = size * (0.6 + r() * 0.9);
        g.fillRect(x + r() * 8 - 4, y + r() * 8 - 4, s, s * (0.6 + r() * 0.5));
      }
    }
  };

  // Verge: dirt, then moss, soft layers so the edge is not a hard line.
  all(0, HALF + 34, VERGE_MOSS, 0.28);
  all(0, HALF + 24, VERGE_DIRT, 0.55);
  all(0, HALF + 10, VERGE_DIRT, 1);
  dots(0, t.n, 3, HALF + 26, [0x6e7a45, 0x2f3d24, 0x7a6a45], 3);
  // Gravel road, ruts and the loose pile down the middle.
  all(0, HALF, GRAVEL);
  all(-HALF * 0.38, 8, RUT, 0.7);
  all(HALF * 0.38, 8, RUT, 0.7);
  all(0, 14, 0xcdb184, 0.55);
  dots(0, t.n, 5, HALF - 3, [0xdcc7a0, 0x8f7550, 0xc5a878, 0x7d6544], 3);
  dots(0, t.n, 1, HALF + 6, [0xe6d6b4, 0x9c8860], 4);

  // Tarmac sections, each with grit blown at its ends.
  for (const [from, to] of t.tarmac) {
    const i0 = Math.round(from / t.step);
    const i1 = Math.round(to / t.step);
    ribbon(i0, i1, 0, HALF, TARMAC);
    ribbon(i0, i1, -(HALF - 5), 1.6, 0xe9e4d6, 0.85);
    ribbon(i0, i1, HALF - 5, 1.6, 0xe9e4d6, 0.85);
    for (let i = i0; i < i1; i += 6) ribbon(i, Math.min(i + 3, i1), 0, 1.5, 0xe8c85a, 0.9);
    dots(i0, i1, 3, HALF - 4, [0x474c55, 0x2e3137, 0x50555e], 2);
    dots(i0 - 3, i0 + 4, 8, HALF - 4, [0xcdb184, 0x9c8860], 3);
    dots(i1 - 3, i1 + 4, 8, HALF - 4, [0xcdb184, 0x9c8860], 3);
  }

  // The line (a chequered band, on tarmac) and a stripe at each checkpoint.
  for (let q = 0; q < GATES; q++) {
    const i = Math.round(t.gates[q]!.s / t.step);
    if (q === 0) {
      const sq = 7;
      for (let row = 0; row < 2; row++) {
        for (let c = -Math.floor(HALF / sq); c < Math.floor(HALF / sq); c++) {
          const [x, y] = at(i + row, c * sq + sq / 2);
          g.fillStyle((c + row) % 2 === 0 ? 0xf2efe6 : 0x15171b, 1);
          g.fillCircle(x, y, sq * 0.55);
        }
      }
      continue;
    }
    ribbon(i, i + 1, 0, HALF, isTarmac(t, t.gates[q]!.s) ? 0xe8c85a : 0xf1e3b4, 0.45);
  }
  rt.draw(g);
  rt.render();
  g.destroy();
  return rt;
}
