// Shape assembly modes: the same vertices through beginShape() with each of the nine modes
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Eight vertices, nine ways to join them.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));

  const modes = [
    ['POINTS', t.POINTS],
    ['LINES', t.LINES],
    ['LINE_STRIP', t.LINE_STRIP],
    ['LINE_LOOP', t.LINE_LOOP],
    ['TRIANGLES', t.TRIANGLES],
    ['TRIANGLE_STRIP', t.TRIANGLE_STRIP],
    ['TRIANGLE_FAN', t.TRIANGLE_FAN],
    ['QUADS', t.QUADS],
    ['QUAD_STRIP', t.QUAD_STRIP],
  ] as const;
  let index = 0;
  stage.select('Mode', {
    options: modes.map(([name], i) => ({ value: i, label: name })),
    value: 0,
    onChange: (i) => (index = i),
  });

  t.draw(() => {
    t.background(8, 8, 20);
    const { cols, rows } = t.grid!;
    // Cards cycle through the modes on their own.
    const i = stage.preview ? Math.floor(t.secs / 1.5) % modes.length : index;
    const [name, mode] = modes[i]!;
    const r = Math.min(cols * 0.3, rows * 0.8);

    t.char('#');
    t.charColor(255, 190, 90);
    t.cellColor(30, 20, 50);
    t.beginShape(mode);
    // Points alternate between an outer and an inner ring and wobble over time.
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + t.secs * 0.3;
      const rr = k % 2 ? r * 0.55 : r;
      t.vertex(Math.cos(a) * rr * 1.6, Math.sin(a) * rr);
    }
    t.endShape();
    stage.say(`beginShape(t.${name})`);
  });

  return stage.dispose;
};

export default mount;
