// Gravel Rally forest: tree canopies as images, shown by map chunk near the camera
import type * as Phaser from 'phaser';
import type { Tree } from './trees.ts';

const CHUNK = 512;

interface Chunk {
  images: Phaser.GameObjects.Image[];
  x: number;
  y: number;
  shown: boolean;
}

export class Forest {
  private chunks: Chunk[] = [];

  constructor(scene: Phaser.Scene, trees: Tree[]) {
    const byKey = new Map<string, Chunk>();
    for (const t of trees) {
      const cx = Math.floor(t.x / CHUNK);
      const cy = Math.floor(t.y / CHUNK);
      const key = `${cx},${cy}`;
      let chunk = byKey.get(key);
      if (!chunk) {
        chunk = { images: [], x: (cx + 0.5) * CHUNK, y: (cy + 0.5) * CHUNK, shown: true };
        byKey.set(key, chunk);
        this.chunks.push(chunk);
      }
      // The canopy sits at (60, 58) of its 132 px frame.
      chunk.images.push(scene.add.image(t.x, t.y, 'gr-trees', `t${t.kind}`).setOrigin(60 / 132, 58 / 132).setDepth(20));
    }
  }

  objects(): Phaser.GameObjects.GameObject[] {
    return this.chunks.flatMap((c) => c.images);
  }

  /** Shows the chunks within `reach` px of (x, y), the area the camera can see. */
  show(x: number, y: number, reach: number): void {
    const r = reach + CHUNK * 0.75 + 60;
    for (const c of this.chunks) {
      const on = Math.hypot(c.x - x, c.y - y) < r;
      if (on === c.shown) continue;
      c.shown = on;
      for (const i of c.images) i.setVisible(on);
    }
  }
}
