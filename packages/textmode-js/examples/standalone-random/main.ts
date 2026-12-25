// Standalone generator: new TextmodeRandom(seed) gives repeatable values with no sketch at all
import { textmode, TextmodeRandom } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each tile is built from its own TextmodeRandom, seeded by the tile number.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let salt = 'thumbnail-grid';
  stage.text('Seed', { value: salt, onChange: (v) => (salt = v || 'x'), on: 'input', size: 14 });

  t.draw(() => {
    t.background(8, 8, 16);
    const { cols, rows } = t.grid!;
    const tiles = 4;
    const w = Math.floor(cols / tiles);
    const h = Math.floor(rows / 2);
    const seed = stage.preview ? `${salt}-${Math.floor(t.secs / 1.5)}` : salt;
    for (let i = 0; i < tiles * 2; i++) {
      // A generator that exists outside the sketch: same seed and index, same tile every frame.
      const rng = new TextmodeRandom(`${seed}-${i}`);
      t.push();
      t.translate(-cols / 2 + (i % tiles) * w + w / 2, -rows / 2 + Math.floor(i / tiles) * h + h / 2);
      t.char(rng.random(['#', '@', '%', '&', '=', '+']) ?? '#');
      t.charColor(rng.random(100, 255), rng.random(100, 255), rng.random(100, 255));
      t.cellColor(rng.random(0, 40), rng.random(0, 40), rng.random(0, 60));
      t.rotateZ(rng.random(-15, 15));
      t.rect(Math.floor(w * rng.random(0.5, 0.9)), Math.floor(h * rng.random(0.5, 0.9)));
      t.pop();
    }
  });

  return stage.dispose;
};

export default mount;
