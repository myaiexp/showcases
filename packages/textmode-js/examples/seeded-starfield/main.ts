// Seeded sketch: the seed option makes random() repeat, and randomSeed() restarts the sequence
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
  const stage = createStage(el, ctx, { hint: 'The same seed always lays out the same stars; a new seed makes a new sky.' });
  // seed is a create() option: the instance's random generator starts from it.
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14), seed: 'poster-17' }));
  let stars: Star[] = [];

  const layout = (): void => {
    const { cols, rows } = t.grid!;
    stars = Array.from({ length: Math.floor((cols * rows) / 8) }, () => ({
      x: t.random(-cols / 2, cols / 2),
      y: t.random(-rows / 2, rows / 2),
      glyph: t.random(['.', '+', '*']) ?? '.',
      phase: t.random(Math.PI * 2),
    }));
  };
  t.setup(layout);

  const seeds = ['poster-17', 'orion', 'lyra', 42];
  let i = 0;
  const reseed = (seed: string | number): void => {
    // Restarts the sequence without recreating the sketch.
    t.randomSeed(seed);
    layout();
    stage.say(`randomSeed(${JSON.stringify(seed)})`);
  };
  stage.select('Seed', {
    options: seeds.map((s) => ({ value: s, label: String(s) })),
    value: seeds[0],
    onChange: reseed,
  });
  if (stage.preview) stage.every(2200, () => reseed(seeds[++i % seeds.length]!));

  t.draw(() => {
    t.background(4, 6, 14);
    for (const s of stars) {
      const pulse = Math.sin(t.secs * 1.5 + s.phase) * 0.5 + 0.5;
      t.char(s.glyph);
      t.charColor(120 + pulse * 135, 170 + pulse * 70, 255);
      t.push();
      t.translate(s.x, s.y);
      t.point();
      t.pop();
    }
  });

  return stage.dispose;
};

export default mount;
