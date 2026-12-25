// Transform order: translate then rotate orbits the origin, rotate then translate swings the other way
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same two calls in the opposite order land the block somewhere else.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));

  t.draw(() => {
    t.background(8, 8, 18);
    const { cols, rows } = t.grid!;
    const d = cols * 0.22;
    const angle = t.secs * 40;
    const s = Math.floor(Math.min(cols * 0.14, rows * 0.3));

    // Move first, then rotate: the block turns on the spot at its new place.
    t.push();
    t.translate(-d, 0);
    t.rotateZ(angle);
    t.char('A');
    t.charColor(255, 170, 90);
    t.rect(s, s);
    t.pop();

    // Rotate first, then move: the move happens along the rotated axes, so it orbits the origin.
    t.push();
    t.rotateZ(angle);
    t.translate(d, 0);
    t.char('B');
    t.charColor(110, 200, 255);
    t.rect(s, s);
    t.pop();

    stage.say('A: translate then rotate    B: rotate then translate');
  });

  return stage.dispose;
};

export default mount;
