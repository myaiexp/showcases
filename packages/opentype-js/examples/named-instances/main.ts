// fvar named instances: variation.getInstance(i) for the name, variation.set(i) to draw it
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each row selects one named instance with variation.set(index) and draws the same word.' });
  const font = opentype.parse(await fontFile('Changa Variable'));
  const variation = font.variation!;
  const count = variation.fvar()!.instances.length;
  let word = 'Instance';
  let current = 0;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const row = (stage.height - 16) / count;
    const size = row * 0.78;
    for (let i = 0; i < count; i++) {
      const inst = variation.getInstance(i)!;
      const y = 8 + row * (i + 1) - row * 0.2;
      const on = i === current;
      c.fillStyle = on ? ACCENT : INK;
      c.globalAlpha = on ? 1 : 0.55;
      c.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
      c.textAlign = 'left';
      c.fillText(`${i} ${inst.name.en}`, 10, y - row * 0.25);
      // set(i) puts the instance's coordinates into the font's default render options.
      variation.set(i);
      font.getPath(word, 0, 0, size); // writes the varied advances before they are measured
      const w = font.getAdvanceWidth(word, size);
      const path = font.getPath(word, stage.width - w - 14, y, size);
      path.fill = on ? ACCENT : INK;
      path.draw(c);
      c.globalAlpha = 1;
    }
  };

  render();
  if (stage.preview) stage.every(700, (i) => ((current = (i + 1) % count), render()));
  stage.text('Word', { value: word, onChange: (v) => ((word = v || ' '), render()) });
  stage.select('Instance', {
    options: Array.from({ length: count }, (_, i) => ({ value: i, label: `${i}: ${variation.getInstance(i)!.name.en}` })),
    value: current,
    onChange: (v) => ((current = v), render()),
  });
  return stage.dispose;
};

export default mount;
