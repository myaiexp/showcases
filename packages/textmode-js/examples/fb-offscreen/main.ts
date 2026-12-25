// Offscreen framebuffer: draw into a framebuffer between begin() and end(), then draw the result rotated
import { textmode, type TextmodeFramebuffer } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The block of letters is drawn once offscreen; the page only rotates and scales the finished result.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let fb: TextmodeFramebuffer | undefined;
  let zoom = 1;
  stage.slider('Zoom', { min: 0.3, max: 1.5, step: 0.05, value: 1, onInput: (v) => (zoom = v) });

  t.setup(() => {
    // Width and height are in grid cells; a smaller buffer than the grid is enough here.
    fb = t.createFramebuffer({ width: Math.floor(t.grid!.cols * 0.5), height: Math.floor(t.grid!.rows * 0.5) });
  });

  t.draw(() => {
    if (!fb) return;
    // Everything between begin() and end() lands in the framebuffer, not on the layer.
    fb.begin();
    t.clear();
    t.char('A');
    t.charColor(255, 140, 90);
    t.cellColor(30, 10, 40);
    t.rect(fb.width, fb.height);
    t.char('o');
    t.charColor(255);
    t.translate(Math.sin(t.secs * 2) * fb.width * 0.3, 0);
    t.ellipse(fb.height * 0.6, fb.height * 0.6);
    fb.end();

    t.background(8, 14, 30);
    t.rotateZ(t.frameCount * 0.8);
    // A framebuffer is drawn with image(), optionally with a size in cells.
    t.image(fb, fb.width * zoom, fb.height * zoom);
  });

  return stage.dispose;
};

export default mount;
