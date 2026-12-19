// Harbour Crane textures drawn in code: containers, barge, steel, waves
import * as Phaser from 'phaser';

export const BOX_W = 72;
export const BOX_H = 26;
export const BARGE_W = 300;
/** Container paints: teal, brick, mustard, slate, sage. */
export const BOX_COLORS = [0x1f8a8a, 0xb5473a, 0xe0ac38, 0x3f6fb0, 0x5a9a63] as const;
export const boxKey = (i: number): string => `hc-box-${i % BOX_COLORS.length}`;

const shade = (c: number, k: number): number => {
  const ch = (v: number): number => Math.max(0, Math.min(255, Math.round(v * k)));
  return (ch((c >> 16) & 255) << 16) | (ch((c >> 8) & 255) << 8) | ch(c & 255);
};

type Draw = (g: Phaser.GameObjects.Graphics) => void;

function bake(scene: Phaser.Scene, key: string, w: number, h: number, draw: Draw): void {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({}, false);
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

function drawBox(g: Phaser.GameObjects.Graphics, c: number): void {
  g.fillStyle(shade(c, 0.62)).fillRect(0, 0, BOX_W, BOX_H);
  g.fillStyle(c).fillRect(3, 3, BOX_W - 6, BOX_H - 6);
  // Corrugation: alternating ribs down the side.
  for (let x = 6; x < BOX_W - 6; x += 4) {
    g.fillStyle(shade(c, 1.22), 0.55).fillRect(x, 3, 1.5, BOX_H - 6);
    g.fillStyle(shade(c, 0.8), 0.6).fillRect(x + 2, 3, 1.5, BOX_H - 6);
  }
  g.fillStyle(shade(c, 0.5)).fillRect(0, 0, BOX_W, 3).fillRect(0, BOX_H - 3, BOX_W, 3);
  g.fillStyle(shade(c, 0.45));
  for (const [x, y] of [[0, 0], [BOX_W - 5, 0], [0, BOX_H - 5], [BOX_W - 5, BOX_H - 5]] as const) g.fillRect(x, y, 5, 5);
  g.fillStyle(0xffffff, 0.8).fillRect(9, 7, 13, 2.5);
  g.fillStyle(0xffffff, 0.5).fillRect(9, 11, 8, 1.5);
  g.fillStyle(shade(c, 1.35), 0.8).fillRect(3, 3, BOX_W - 6, 1);
}

function drawBarge(g: Phaser.GameObjects.Graphics): void {
  const w = BARGE_W;
  g.fillStyle(0xc2ad8d).fillRect(0, 0, w, 6);
  g.fillStyle(0x7f6e58).fillRect(0, 6, w, 2);
  g.fillStyle(0x2b3542).fillPoints(
    [new Phaser.Math.Vector2(0, 8), new Phaser.Math.Vector2(w, 8), new Phaser.Math.Vector2(w - 16, 52), new Phaser.Math.Vector2(16, 52)],
    true,
  );
  g.fillStyle(0x8c2f2f).fillPoints(
    [new Phaser.Math.Vector2(9, 36), new Phaser.Math.Vector2(w - 9, 36), new Phaser.Math.Vector2(w - 16, 52), new Phaser.Math.Vector2(16, 52)],
    true,
  );
  g.fillStyle(0x45556a);
  for (let x = 14; x < w - 8; x += 18) g.fillRect(x, 12, 2, 2).fillRect(x, 24, 2, 2);
  g.fillStyle(0xf0d9a8, 0.7).fillRect(0, 0, w, 1.5);
}

function drawWave(g: Phaser.GameObjects.Graphics, fill: number, alpha: number, crest: number): void {
  // The body fades to nothing downwards, so a tiled strip never ends in a hard line.
  const pts: Phaser.Math.Vector2[] = [];
  for (let x = 0; x <= 120; x += 6) pts.push(new Phaser.Math.Vector2(x, 6 + Math.sin((x / 120) * Math.PI * 2) * 3));
  pts.push(new Phaser.Math.Vector2(120, 14), new Phaser.Math.Vector2(0, 14));
  g.fillStyle(fill, alpha).fillPoints(pts, true);
  for (let y = 14; y < 40; y += 2) g.fillStyle(fill, alpha * (1 - (y - 14) / 26)).fillRect(0, y, 120, 2);
  g.lineStyle(2, crest, 0.9).beginPath();
  pts.slice(0, -2).forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.strokePath();
}

function drawLattice(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0xe2762f).fillRect(0, 0, 4, 64).fillRect(26, 0, 4, 64);
  g.lineStyle(3, 0xc2551c, 1).lineBetween(2, 0, 28, 32).lineBetween(28, 32, 2, 64);
  g.fillStyle(0xffb06a, 0.7).fillRect(0, 0, 1.5, 64).fillRect(26, 0, 1.5, 64);
}

function drawGirder(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0xe2762f).fillRect(0, 0, 48, 4).fillRect(0, 18, 48, 4);
  g.lineStyle(3, 0xc2551c, 1).lineBetween(0, 20, 24, 2).lineBetween(24, 2, 48, 20);
  g.fillStyle(0xffb06a, 0.7).fillRect(0, 0, 48, 1.5);
}

function drawSkyline(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0x3a3358);
  let x = 0;
  let k = 7;
  while (x < 640) {
    k = (k * 1103515245 + 12345) & 0x7fffffff;
    const w = 24 + (k % 40);
    const h = 24 + ((k >> 8) % 48);
    g.fillRect(x, 120 - h, w, h);
    if (k % 5 === 0) g.fillRect(x + w / 2 - 1, 120 - h - 16, 2, 16);
    x += w + 3;
  }
  for (const cx of [120, 380, 560]) {
    g.fillRect(cx, 20, 4, 100).fillRect(cx + 40, 20, 4, 100).fillRect(cx - 14, 18, 84, 4).fillRect(cx - 14, 18, 3, 12);
  }
}

/** Draws every texture the game uses; safe to call twice. */
export function makeTextures(scene: Phaser.Scene): void {
  BOX_COLORS.forEach((c, i) => bake(scene, boxKey(i), BOX_W, BOX_H, (g) => drawBox(g, c)));
  bake(scene, 'hc-barge', BARGE_W, 54, drawBarge);
  bake(scene, 'hc-wave-back', 120, 40, (g) => drawWave(g, 0x1c7f91, 0.7, 0x7fd6d0));
  bake(scene, 'hc-wave-front', 120, 40, (g) => drawWave(g, 0x2aa6a0, 0.55, 0xd8fbf4));
  bake(scene, 'hc-lattice', 30, 64, drawLattice);
  bake(scene, 'hc-girder', 48, 22, drawGirder);
  // Four clear rows below the buildings: a tiled edge would otherwise wrap into a line.
  bake(scene, 'hc-skyline', 640, 124, drawSkyline);
  bake(scene, 'hc-trolley', 44, 20, (g) => {
    g.fillStyle(0x2b3542).fillRoundedRect(0, 4, 44, 14, 3);
    g.fillStyle(0xf2c230).fillRect(4, 8, 36, 3);
    g.fillStyle(0x131820).fillCircle(9, 18, 4).fillCircle(35, 18, 4);
  });
  bake(scene, 'hc-hook', 30, 14, (g) => {
    g.fillStyle(0x2b3542).fillRoundedRect(0, 3, 30, 8, 2);
    g.fillStyle(0xf2c230).fillRect(3, 5, 24, 2);
    g.fillStyle(0xf2c230).fillRect(0, 9, 4, 5).fillRect(26, 9, 4, 5);
  });
  bake(scene, 'hc-flag', 22, 12, (g) => {
    g.fillStyle(0xf2f2ee).fillPoints(
      [new Phaser.Math.Vector2(0, 0), new Phaser.Math.Vector2(22, 6), new Phaser.Math.Vector2(0, 12)],
      true,
    );
    g.fillStyle(0xd13f3f).fillPoints(
      [new Phaser.Math.Vector2(0, 3), new Phaser.Math.Vector2(11, 6), new Phaser.Math.Vector2(0, 9)],
      true,
    );
  });
  bake(scene, 'hc-dot', 16, 16, (g) => {
    for (let r = 8; r > 0; r -= 2) g.fillStyle(0xffffff, 0.16).fillCircle(8, 8, r);
  });
  bake(scene, 'hc-cloud', 180, 56, (g) => {
    g.fillStyle(0xffffff, 0.5);
    for (const [x, y, r] of [[40, 36, 18], [70, 26, 24], [104, 30, 22], [136, 38, 16], [90, 42, 20]] as const) g.fillCircle(x, y, r);
  });
}
