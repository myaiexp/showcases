// random() overloads: none, max, min and max, or an array to pick from
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Four calls, four rows: each column is a fresh random value, refreshed a few times a second.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14), seed: 'overloads' }));
  let rows4: string[][] = [];

  const roll = (): void => {
    const { cols } = t.grid!;
    const n = Math.floor(cols * 0.8);
    const glyphs = [' ', '.', ':', '*', '#'];
    rows4 = [
      // random(): 0 up to, but not including, 1
      Array.from({ length: n }, () => glyphs[Math.floor(t.random() * glyphs.length)]!),
      // random(max): 0 up to max, here a column index
      Array.from({ length: n }, () => String(Math.floor(t.random(10)))),
      // random(min, max): a range that includes negatives, mapped to arrows
      Array.from({ length: n }, () => (t.random(-4, 4) < 0 ? '<' : '>')),
      // random(array): pick one element, undefined only for an empty array
      Array.from({ length: n }, () => t.random(['.', ':', '*', '#']) ?? ' '),
    ];
  };
  // t.grid exists only from setup() on, so the first roll happens there.
  t.setup(roll);
  stage.every(stage.preview ? 450 : 300, () => t.grid && roll());

  t.draw(() => {
    t.background(8, 8, 16);
    const { cols, rows } = t.grid!;
    const labels = ['random()', 'random(10)', 'random(-4, 4)', 'random([...])'];
    rows4.forEach((row, r) => {
      const y = Math.round((r - 1.5) * rows * 0.2);
      t.printAlign('left', 'middle');
      t.charColor(255, 190, 100);
      t.print(row.join(''), Math.round(-cols * 0.4), y);
      if (!stage.preview) {
        t.charColor(120, 140, 180);
        t.print(labels[r]!, Math.round(-cols * 0.4), y - 1);
      }
    });
  });

  return stage.dispose;
};

export default mount;
