// Draws a 12-frame blob sprite sheet on a canvas texture: idle 0-3, run 4-7, attack 8-11
import type * as Phaser from 'phaser';

export const BLOB_FRAMES = { idle: [0, 3], run: [4, 7], attack: [8, 11] } as const;

export function makeBlobSheet(scene: Phaser.Scene, key: string, size = 64): void {
  const tex = scene.textures.createCanvas(key, size * 12, size)!;
  const c = tex.getContext();
  for (let i = 0; i < 12; i++) {
    const group = Math.floor(i / 4);
    const k = i % 4;
    c.save();
    c.translate(i * size, 0);
    const cx = size / 2;
    const base = size - 8;
    const color = ['#7dffb0', '#7dd3fc', '#ff7a8a'][group]!;
    c.fillStyle = color;
    c.strokeStyle = '#0f131a';
    c.lineWidth = 3;
    if (group === 0) {
      // idle: the body squashes and stretches
      const s = Math.sin((k / 4) * Math.PI * 2) * 0.12;
      c.beginPath();
      c.ellipse(cx, base - 18 * (1 - s), 22 * (1 + s), 18 * (1 - s), 0, 0, Math.PI * 2);
    } else if (group === 1) {
      // run: leaning wide body with feet that swap
      c.beginPath();
      c.ellipse(cx + 3, base - 16, 25, 16, 0.18, 0, Math.PI * 2);
    } else {
      // attack: the body grows spikes
      c.beginPath();
      const spike = 4 + k * 4;
      for (let a = 0; a < 12; a++) {
        const r = a % 2 ? 16 : 16 + spike;
        const ang = (a / 12) * Math.PI * 2;
        c.lineTo(cx + Math.cos(ang) * r, base - 20 + Math.sin(ang) * r);
      }
      c.closePath();
    }
    c.fill();
    c.stroke();
    if (group === 1) {
      c.fillStyle = '#0f131a';
      c.fillRect(cx - 14 + (k % 2) * 16, base - 4, 10, 6);
      c.fillRect(cx + 2 - (k % 2) * 16, base - 4, 10, 6);
    }
    c.fillStyle = '#0f131a';
    c.beginPath();
    c.arc(cx + 6, base - 22, 4, 0, Math.PI * 2);
    c.fill();
    c.restore();
    // Frames are named by number, which is what generateFrameNumbers looks up.
    tex.add(i, 0, i * size, 0, size, size);
  }
  tex.refresh();
}
