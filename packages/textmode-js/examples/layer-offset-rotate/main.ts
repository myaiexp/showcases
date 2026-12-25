// Layer offset and rotation: moving and turning a whole layer at compositing time
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The layer is placed when it is composited; the drawing inside it never moves.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  const card = t.layers.add({ opacity: 0.9, blendMode: t.BLEND_NORMAL });
  let ox = 0;
  let oy = 0;
  let rot = 0;
  stage.slider('offset X (px)', { min: -150, max: 150, step: 1, value: 0, onInput: (v) => (ox = v) });
  stage.slider('offset Y (px)', { min: -100, max: 100, step: 1, value: 0, onInput: (v) => (oy = v) });
  stage.slider('rotateZ (degrees)', { min: -90, max: 90, step: 1, value: 0, onInput: (v) => (rot = v) });

  t.draw(() => {
    t.background(6, 10, 22);
    t.char('+');
    t.charColor(50, 70, 110);
    t.rect(t.grid!.cols, t.grid!.rows);
  });

  card.draw(() => {
    t.clear();
    const { cols, rows } = card.grid!;
    t.char('=');
    t.charColor(255, 220, 140);
    t.cellColor(70, 30, 20);
    t.rect(cols * 0.4, rows * 0.4);
    t.char('X');
    t.charColor(255);
    t.point();
    // Cards animate the placement; the full view uses the sliders.
    if (stage.preview) {
      ox = Math.sin(t.secs) * 60;
      oy = Math.cos(t.secs * 0.7) * 25;
      rot = Math.sin(t.secs * 0.8) * 40;
    }
    card.offset(ox, oy);
    card.rotateZ(rot);
  });

  return stage.dispose;
};

export default mount;
