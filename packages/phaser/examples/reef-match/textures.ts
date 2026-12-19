// Every texture Reef draws in code: six creatures, special overlays, tiles, spark, bubble, water maps
import * as Phaser from 'phaser';
import { CREATURE, INK } from './consts.ts';

const S = 96;
const C = S / 2;

type G = Phaser.GameObjects.Graphics;

const mix = (c: number, t: number): number => {
  const k = (v: number): number => Math.round(v + (t >= 0 ? 255 - v : v) * t);
  return (k((c >> 16) & 255) << 16) | (k((c >> 8) & 255) << 8) | k(c & 255);
};

function bake(scene: Phaser.Scene, key: string, size: number, draw: (g: G) => void): void {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({}, false);
  draw(g);
  g.generateTexture(key, size, size);
  g.destroy();
}

const star = (cx: number, cy: number, pts: number, outer: number, inner: number, rot: number): Phaser.Math.Vector2[] =>
  Array.from({ length: pts * 2 }, (_, i) => {
    const a = rot + (Math.PI * i) / pts;
    const r = i % 2 ? inner : outer;
    return new Phaser.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  });

/** Urchin: a round body bristling with spines. */
function urchin(g: G): void {
  const c = CREATURE[0];
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * 2 * i) / 16;
    g.lineStyle(5, INK, 1).lineBetween(C + Math.cos(a) * 20, C + Math.sin(a) * 20, C + Math.cos(a) * 42, C + Math.sin(a) * 42);
    g.lineStyle(3, mix(c, 0.35), 1).lineBetween(C + Math.cos(a) * 20, C + Math.sin(a) * 20, C + Math.cos(a) * 41, C + Math.sin(a) * 41);
  }
  g.fillStyle(INK).fillCircle(C, C, 28).fillStyle(c).fillCircle(C, C, 25);
  g.fillStyle(mix(c, 0.3)).fillCircle(C - 7, C - 8, 11);
  g.fillStyle(INK).fillCircle(C - 8, C + 2, 3.2).fillCircle(C + 8, C + 2, 3.2);
}

/** Starfish: five fat arms. */
function starfish(g: G): void {
  const c = CREATURE[1];
  g.fillStyle(INK).fillPoints(star(C, C + 2, 5, 46, 21, -Math.PI / 2), true);
  g.fillStyle(c).fillPoints(star(C, C + 2, 5, 41, 19, -Math.PI / 2), true);
  g.fillStyle(mix(c, 0.35));
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (Math.PI * 2 * i) / 5;
    g.fillCircle(C + Math.cos(a) * 14, C + 2 + Math.sin(a) * 14, 2.6).fillCircle(C + Math.cos(a) * 26, C + 2 + Math.sin(a) * 26, 2.2);
  }
  g.fillStyle(INK).fillCircle(C - 6, C - 2, 3).fillCircle(C + 6, C - 2, 3);
}

/** Shell: a ribbed fan on a hinge. */
function shell(g: G): void {
  const c = CREATURE[2];
  g.fillStyle(INK).slice(C, 78, 44, Math.PI, Math.PI * 2).fillPath();
  g.fillStyle(c).slice(C, 78, 40, Math.PI, Math.PI * 2).fillPath();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (Math.PI * (i + 0.5)) / 7;
    g.lineStyle(2.5, mix(c, -0.3), 1).lineBetween(C, 78, C + Math.cos(a) * 38, 78 + Math.sin(a) * 38);
  }
  g.fillStyle(mix(c, 0.4)).slice(C, 78, 14, Math.PI, Math.PI * 2).fillPath();
  g.fillStyle(INK).fillRoundedRect(C - 17, 76, 34, 11, 4).fillStyle(mix(c, -0.25)).fillRoundedRect(C - 14, 77, 28, 8, 3);
}

/** Crab: a wide shell, two raised claws, eyes on stalks. */
function crab(g: G): void {
  const c = CREATURE[3];
  for (const s of [-1, 1]) {
    for (let n = 0; n < 3; n++) g.lineStyle(5, INK).lineBetween(C + s * 22, 60 + n * 5, C + s * (36 + n * 3), 72 + n * 6);
    g.lineStyle(5, INK).lineBetween(C + s * 26, 50, C + s * 36, 32);
    g.fillStyle(INK).fillCircle(C + s * 36, 28, 15).fillStyle(c).fillCircle(C + s * 36, 28, 12);
    g.fillStyle(INK).fillTriangle(C + s * 36, 28, C + s * 30, 12, C + s * 43, 16);
    g.lineStyle(3, INK).lineBetween(C + s * 8, 42, C + s * 8, 34);
    g.fillStyle(0xffffff).fillCircle(C + s * 8, 32, 5).fillStyle(INK).fillCircle(C + s * 8, 32, 2.4);
  }
  g.fillStyle(INK).fillEllipse(C, 58, 60, 40).fillStyle(c).fillEllipse(C, 58, 54, 34);
  g.fillStyle(mix(c, 0.3)).fillEllipse(C - 6, 52, 26, 12);
}

/** Anemone: a stalk with a crown of waving tentacles. */
function anemone(g: G): void {
  const c = CREATURE[4];
  for (let i = 0; i < 7; i++) {
    const t = (i - 3) / 3;
    const pts = [0, 0.3, 0.6, 1].map((u) => new Phaser.Math.Vector2(C + t * 38 * u + Math.sin(u * 3 + i) * 5, 62 - u * 48));
    g.lineStyle(8, INK).strokePoints(pts, false);
    g.lineStyle(4.5, i % 2 ? mix(c, 0.3) : c).strokePoints(pts, false);
    g.fillStyle(INK).fillCircle(pts[3]!.x, pts[3]!.y, 5.5).fillStyle(0xfff0a0).fillCircle(pts[3]!.x, pts[3]!.y, 3.5);
  }
  g.fillStyle(INK).fillPoints([new Phaser.Math.Vector2(22, 60), new Phaser.Math.Vector2(74, 60), new Phaser.Math.Vector2(66, 86), new Phaser.Math.Vector2(30, 86)], true);
  g.fillStyle(mix(c, -0.25)).fillPoints([new Phaser.Math.Vector2(26, 62), new Phaser.Math.Vector2(70, 62), new Phaser.Math.Vector2(63, 82), new Phaser.Math.Vector2(33, 82)], true);
}

/** Pearl: a plain bright sphere with a shine. */
function pearl(g: G): void {
  const c = CREATURE[5];
  g.fillStyle(INK).fillCircle(C, C + 2, 34).fillStyle(0x8fb0ff).fillCircle(C, C + 2, 31).fillStyle(mix(c, -0.1)).fillCircle(C - 2, C - 1, 27);
  g.fillStyle(0xffffff).fillCircle(C - 7, C - 8, 19).fillStyle(mix(0x9fc0ff, 0.5), 0.6).fillCircle(C + 9, C + 11, 10);
  g.fillStyle(0xffffff).fillEllipse(C - 12, C - 14, 14, 8);
}

function overlays(scene: Phaser.Scene): void {
  const ring = (g: G): void => {
    g.lineStyle(4, 0xffffff, 0.95).strokeCircle(C, C, 43).lineStyle(2, INK, 0.5).strokeCircle(C, C, 46);
  };
  const arrow = (g: G, dx: number, dy: number): void => {
    for (const s of [-1, 1]) {
      const px = C + s * dx * 34;
      const py = C + s * dy * 34;
      g.fillStyle(0xffffff).fillTriangle(px + s * dx * 8, py + s * dy * 8, px - dy * 9, py + dx * 9, px + dy * 9, py - dx * 9);
    }
  };
  bake(scene, 'reef-row', S, (g) => {
    ring(g);
    arrow(g, 1, 0);
  });
  bake(scene, 'reef-col', S, (g) => {
    ring(g);
    arrow(g, 0, 1);
  });
  bake(scene, 'reef-bomb', S, (g) => {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      g.lineStyle(3, 0xffffff, 0.95).strokeCircle(C + Math.cos(a) * 38, C + Math.sin(a) * 38, 6);
    }
    g.fillStyle(0xffffff, 0.25).fillCircle(C, C, 40);
  });
  bake(scene, 'reef-whirl', S, (g) => {
    const pts = Array.from({ length: 40 }, (_, i) => new Phaser.Math.Vector2(C + Math.cos(i * 0.5) * (4 + i * 1.05), C + Math.sin(i * 0.5) * (4 + i * 1.05)));
    g.lineStyle(7, INK, 0.5).strokePoints(pts, false).lineStyle(4, 0xffffff, 0.95).strokePoints(pts, false);
  });
}

/** A seamless field of soft sine bands as a canvas texture. */
function field(scene: Phaser.Scene, key: string, size: number, fn: (u: number, v: number) => [number, number, number, number]): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, size, size)!;
  const ctx = tex.getContext();
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = fn((x / size) * Math.PI * 2, (y / size) * Math.PI * 2);
      img.data.set(px, (y * size + x) * 4);
    }
  }
  ctx.putImageData(img, 0, 0);
  tex.refresh();
}

export function bakeTextures(scene: Phaser.Scene): void {
  [urchin, starfish, shell, crab, anemone, pearl].forEach((draw, k) => bake(scene, `reef-c${k}`, S, draw));
  overlays(scene);
  bake(scene, 'reef-cell', 64, (g) => {
    g.fillStyle(0x0a4358, 0.55).fillRoundedRect(3, 3, 58, 58, 10);
    g.fillStyle(0x0d5870, 0.5).fillRoundedRect(3, 3, 58, 24, 10);
  });
  bake(scene, 'reef-sand', 64, (g) => {
    g.fillStyle(0xcfa86a).fillRoundedRect(2, 2, 60, 60, 11).fillStyle(0xe8c98f).fillRoundedRect(4, 4, 56, 28, 9);
    g.fillStyle(0xa9824a, 0.7);
    for (let i = 0; i < 9; i++) g.fillCircle(8 + ((i * 23) % 50), 10 + ((i * 17) % 46), 1.6);
  });
  bake(scene, 'reef-cursor', 72, (g) => {
    g.lineStyle(5, 0xffffff, 1).strokeRoundedRect(4, 4, 64, 64, 14).lineStyle(2, INK, 0.6).strokeRoundedRect(1, 1, 70, 70, 16);
  });
  bake(scene, 'reef-spark', 16, (g) => {
    g.fillStyle(0xffffff, 0.25).fillCircle(8, 8, 8).fillStyle(0xffffff, 0.6).fillCircle(8, 8, 5).fillStyle(0xffffff, 1).fillCircle(8, 8, 3);
  });
  bake(scene, 'reef-bubble', 16, (g) => {
    g.lineStyle(1.5, 0xd8f6ff, 0.9).strokeCircle(8, 8, 6).fillStyle(0xffffff, 0.35).fillCircle(5.5, 5.5, 1.8);
  });
  // Caustic light: bright where two sine sheets cross.
  field(scene, 'reef-caustic', 128, (u, v) => {
    const a = Math.abs(Math.sin(u * 2 + Math.sin(v * 2) * 1.2));
    const b = Math.abs(Math.sin(v * 3 + Math.sin(u * 2 + 1) * 1.4));
    const l = Math.pow(1 - Math.min(a, b), 5);
    return [150, 235, 255, Math.round(l * 150)];
  });
  // Displacement map: red and green carry the push, 128 means none.
  field(scene, 'reef-dmap', 128, (u, v) => [
    128 + Math.sin(v * 2 + Math.sin(u) * 1.5) * 127,
    128 + Math.sin(u * 2 + Math.cos(v * 2) * 1.5) * 127,
    128,
    255,
  ]);
}
