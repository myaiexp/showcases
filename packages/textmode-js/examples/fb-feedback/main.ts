// Framebuffer feedback trails: two framebuffers ping-pong so each frame draws over a faded copy of the last
import { textmode, type TextmodeFramebuffer } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The previous frame is drawn back in slightly smaller and dimmer, then a new dot is added.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let a: TextmodeFramebuffer | undefined;
  let b: TextmodeFramebuffer | undefined;
  let decay = 0.96;
  stage.slider('Zoom per frame', { min: 0.9, max: 1.02, step: 0.005, value: decay, onInput: (v) => (decay = v) });

  t.setup(() => {
    a = t.createFramebuffer({});
    b = t.createFramebuffer({});
  });

  t.draw(() => {
    if (!a || !b) return;
    // Never read and write the same buffer: render into b while sampling a, then swap.
    b.begin();
    t.clear();
    t.push();
    t.rotateZ(1.5);
    t.charColor(200);
    t.image(a, a.width * decay, a.height * decay);
    t.pop();
    t.char('@');
    t.charColor(120 + 120 * Math.sin(t.secs), 200, 255 - 100 * Math.sin(t.secs));
    t.push();
    t.translate(Math.cos(t.secs * 1.7) * b.width * 0.3, Math.sin(t.secs * 2.3) * b.height * 0.3);
    t.ellipse(3, 2);
    t.pop();
    b.end();
    [a, b] = [b, a];

    t.background(0);
    t.image(a);
  });

  return stage.dispose;
};

export default mount;
