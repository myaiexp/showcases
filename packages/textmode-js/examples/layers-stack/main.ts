// Stacked layers: a base layer and two user layers, each with its own draw callback, opacity and visibility
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each layer keeps its own grid and glyph state; the compositor stacks them bottom to top.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  // User layers are composited above the base layer, in the order they were added.
  const glow = t.layers.add({ opacity: 0.8, blendMode: t.BLEND_SCREEN });
  const ring = t.layers.add({ opacity: 1 });

  // t.draw() is shorthand for drawing on the base layer.
  t.draw(() => {
    t.background(8, 12, 30);
    t.char('.');
    t.charColor(70, 90, 140);
    t.rect(t.grid!.cols, t.grid!.rows);
  });

  glow.draw(() => {
    t.clear();
    t.char('*');
    t.charColor(120, 220, 255);
    t.rotateZ(t.frameCount * 2);
    t.rect(glow.grid!.rows * 0.9, glow.grid!.rows * 0.45);
  });

  ring.draw(() => {
    t.clear();
    t.char('o');
    t.charColor(255, 190, 90);
    const r = ring.grid!.rows * 0.32;
    t.translate(Math.cos(t.secs * 1.6) * r * 1.6, Math.sin(t.secs * 1.6) * r);
    t.ellipse(r, r);
  });

  stage.slider('Glow opacity', { min: 0, max: 1, step: 0.05, value: 0.8, onInput: (v) => glow.opacity(v) });
  stage.toggle('Show ring layer', { checked: true, onChange: (on) => (on ? ring.show() : ring.hide()) });
  // In a card, the ring layer blinks on its own.
  if (stage.preview) stage.every(1200, (i) => (i % 2 ? ring.show() : ring.hide()));

  return stage.dispose;
};

export default mount;
