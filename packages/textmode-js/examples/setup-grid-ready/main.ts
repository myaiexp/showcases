// Setup runs once the grid and font exist, so layout can depend on them
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Star {
  x: number;
  y: number;
  glyph: string;
  phase: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Layout is computed once in setup(), then draw() only animates it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14), seed: 'setup-demo' }));
  const stars: Star[] = [];

  // setup() may be async. It runs after the renderer, the base layer and the default font are
  // ready, so t.grid and t.font are available here but not before.
  t.setup(async () => {
    const { cols, rows } = t.grid!;
    const count = Math.floor((cols * rows) / 9);
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.floor(t.random(-cols / 2, cols / 2)),
        y: Math.floor(t.random(-rows / 2, rows / 2)),
        glyph: t.random(['.', '+', '*', '·']) ?? '.',
        phase: t.random(Math.PI * 2),
      });
    }
    stage.say(`setup(): grid ${cols}x${rows}, ${t.font.characters.length} glyphs in the font, ${count} stars placed`);
  });

  t.draw(() => {
    t.background(4, 6, 14);
    for (const s of stars) {
      const pulse = Math.sin(t.secs * 1.6 + s.phase) * 0.5 + 0.5;
      t.char(s.glyph);
      t.charColor(90 + pulse * 165, 150 + pulse * 90, 255);
      t.push();
      t.translate(s.x, s.y);
      t.point();
      t.pop();
    }
  });

  return stage.dispose;
};

export default mount;
