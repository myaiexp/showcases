// Every Neon Arena texture, drawn in code with Graphics.generateTexture
import * as Phaser from 'phaser';
import { COLOR } from './types.ts';

type Draw = (g: Phaser.GameObjects.Graphics) => void;

/** Glowing outline over a faint fill, the look of everything in the arena. */
function neon(g: Phaser.GameObjects.Graphics, color: number, width = 3): void {
  g.fillStyle(color, 0.22).lineStyle(width, color, 1);
}

function polygon(g: Phaser.GameObjects.Graphics, pts: number[]): void {
  const path = new Phaser.Geom.Polygon(pts);
  g.fillPoints(path.points, true).strokePoints(path.points, true, true);
}

export function makeTextures(scene: Phaser.Scene): void {
  const g = scene.make.graphics({}, false);
  const make = (key: string, w: number, h: number, draw: Draw): void => {
    if (scene.textures.exists(key)) return;
    g.clear();
    draw(g);
    g.generateTexture(key, w, h);
  };

  make('ship', 44, 44, (d) => {
    neon(d, COLOR.cyan, 3);
    polygon(d, [40, 22, 7, 6, 14, 22, 7, 38]);
    d.fillStyle(0xffffff, 1).fillCircle(17, 22, 3);
  });
  make('bolt', 24, 8, (d) => {
    d.fillStyle(0xbff6ff, 1).fillRoundedRect(0, 1, 24, 6, 3);
    d.fillStyle(0xffffff, 1).fillRoundedRect(8, 2.5, 14, 3, 1.5);
  });
  make('ebolt', 14, 14, (d) => {
    d.fillStyle(COLOR.pink, 0.4).fillCircle(7, 7, 7);
    d.fillStyle(0xffd0e8, 1).fillCircle(7, 7, 3.5);
  });
  // Enemies: a soft halo baked under a bold filled body, a thick neon stroke and a bright core.
  const halo = (d: Phaser.GameObjects.Graphics, c: number, cx: number, r: number): void => {
    d.fillStyle(c, 0.1).fillCircle(cx, cx, r);
    d.fillStyle(c, 0.16).fillCircle(cx, cx, r * 0.8);
  };
  const solid = (d: Phaser.GameObjects.Graphics, c: number): void => {
    d.fillStyle(c, 0.62).lineStyle(4, c, 1);
  };
  const core = (d: Phaser.GameObjects.Graphics, c: number, cx: number, r: number): void => {
    d.fillStyle(c, 1).fillCircle(cx, cx, r).fillStyle(0xffffff, 1).fillCircle(cx, cx, r * 0.55);
  };
  make('drifter', 56, 56, (d) => {
    halo(d, COLOR.pink, 28, 27);
    solid(d, COLOR.pink);
    d.fillCircle(28, 28, 15).strokeCircle(28, 28, 15);
    core(d, COLOR.pink, 28, 8);
  });
  make('mini', 34, 34, (d) => {
    halo(d, COLOR.pink, 17, 16);
    solid(d, COLOR.pink);
    d.lineStyle(3, COLOR.pink, 1).fillCircle(17, 17, 9).strokeCircle(17, 17, 9);
    core(d, COLOR.pink, 17, 4.5);
  });
  make('splitter', 72, 72, (d) => {
    halo(d, COLOR.amber, 36, 35);
    solid(d, COLOR.amber);
    polygon(d, [36, 10, 62, 36, 36, 62, 10, 36]);
    d.lineStyle(3, 0xffffff, 0.9).lineBetween(36, 22, 36, 50).lineBetween(22, 36, 50, 36);
    core(d, COLOR.amber, 36, 7);
  });
  make('dasher', 58, 58, (d) => {
    halo(d, COLOR.orange, 29, 28);
    solid(d, COLOR.orange);
    polygon(d, [52, 29, 9, 8, 19, 29, 9, 50]);
    core(d, COLOR.orange, 28, 6);
  });
  make('turret', 80, 80, (d) => {
    halo(d, COLOR.violet, 40, 39);
    solid(d, COLOR.violet);
    const pts: number[] = [];
    for (let i = 0; i < 6; i++) pts.push(40 + Math.cos((i * Math.PI) / 3) * 29, 40 + Math.sin((i * Math.PI) / 3) * 29);
    polygon(d, pts);
    d.lineStyle(3, 0xffffff, 0.85).strokeCircle(40, 40, 14);
    core(d, COLOR.violet, 40, 8);
  });
  make('pickup-spread', 34, 34, (d) => {
    neon(d, COLOR.green, 3);
    d.fillCircle(17, 17, 14).strokeCircle(17, 17, 14);
    d.lineStyle(2.5, COLOR.green, 1).lineBetween(9, 17, 25, 17).lineBetween(11, 10, 25, 14).lineBetween(11, 24, 25, 20);
  });
  make('pickup-shield', 34, 34, (d) => {
    neon(d, COLOR.blue, 3);
    d.fillCircle(17, 17, 14).strokeCircle(17, 17, 14);
    d.lineStyle(2.5, COLOR.blue, 1).strokeCircle(17, 17, 6);
  });
  make('shield', 72, 72, (d) => {
    d.fillStyle(COLOR.blue, 0.14).fillCircle(36, 36, 32);
    d.lineStyle(3, COLOR.blue, 0.95).strokeCircle(36, 36, 32);
  });
  make('spark', 16, 16, (d) => {
    d.fillStyle(0xffffff, 0.18).fillCircle(8, 8, 8);
    d.fillStyle(0xffffff, 0.45).fillCircle(8, 8, 5);
    d.fillStyle(0xffffff, 1).fillCircle(8, 8, 2.5);
  });
  make('portal', 112, 112, (d) => {
    for (let i = 0; i < 3; i++) {
      d.lineStyle(3 - i * 0.6, COLOR.violet, 0.9 - i * 0.2).strokeCircle(56, 56, 50 - i * 14);
    }
    d.fillStyle(COLOR.violet, 0.18).fillCircle(56, 56, 22);
  });
  make('grid', 100, 100, (d) => {
    d.lineStyle(2, 0x3a56c8, 1).lineBetween(0, 1, 100, 1).lineBetween(1, 0, 1, 100);
    d.fillStyle(0x4a6aff, 0.9).fillRect(0, 0, 3, 3);
  });
  g.destroy();
}
