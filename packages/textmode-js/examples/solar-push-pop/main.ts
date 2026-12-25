// Nested push and pop: a sun, a planet and a moon, each transform saved and restored in turn
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each body moves inside its parent: push() saves the state, pop() restores it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));

  t.draw(() => {
    t.background(4, 4, 12);
    const { cols, rows } = t.grid!;
    const r = Math.min(cols * 0.2, rows * 0.8);

    t.push(); // sun at the centre
    t.char('O');
    t.charColor(255, 200, 80);
    t.ellipse(Math.floor(r * 0.9), Math.floor(r * 0.6));

    t.push(); // planet: orbit then offset, so everything drawn inside orbits with it
    t.rotateZ(t.secs * 30);
    t.translate(r * 1.5, 0);
    t.char('o');
    t.charColor(110, 190, 255);
    t.ellipse(7, 5);

    t.push(); // moon, relative to the planet
    t.rotateZ(t.secs * 120);
    t.translate(5, 0);
    t.char('.');
    t.charColor(220);
    t.point();
    t.pop(); // back to the planet's frame

    t.pop(); // back to the sun's frame
    t.pop(); // back to the plain centred frame

    // State was restored: this is drawn with the default transform and the colour from before the sun.
    t.char('+');
    t.charColor(90);
    t.point();
  });

  return stage.dispose;
};

export default mount;
