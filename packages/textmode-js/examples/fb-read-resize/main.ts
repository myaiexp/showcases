// Read pixels and resize: resize() a framebuffer on demand and read its colour attachment back to the CPU
import { textmode, type TextmodeFramebuffer } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The caption is computed from readPixels(1): how many cells of the buffer hold a glyph colour.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  let fb: TextmodeFramebuffer | undefined;
  let cells = 16;
  stage.slider('Buffer size (cells)', { min: 4, max: 40, step: 2, value: cells, onInput: (v) => (cells = v) });

  t.setup(() => {
    fb = t.createFramebuffer({ width: cells, height: Math.round(cells / 2) });
  });
  if (stage.preview) stage.every(1500, (i) => (cells = [12, 24, 36, 18][i % 4]!));

  t.draw(() => {
    if (!fb) return;
    const h = Math.round(cells / 2);
    // resize() only when the size changed: it reallocates the buffer's textures.
    if (fb.width !== cells || fb.height !== h) fb.resize(cells, h);
    fb.begin();
    t.clear();
    t.char('X');
    t.charColor(255, 200, 80);
    t.ellipse(fb.width * 0.8 * (0.6 + 0.4 * Math.sin(t.secs * 2)), fb.height * 0.8);
    fb.end();

    // Attachment 1 is the glyph colour. RGBA bytes; alpha 0 means nothing was drawn in that cell.
    const rgba = fb.readPixels(1);
    let lit = 0;
    for (let i = 3; i < rgba.length; i += 4) if (rgba[i]! > 0) lit++;
    stage.say(`${fb.width}x${fb.height} cells, ${lit} drawn`);

    t.background(8, 12, 28);
    t.image(fb, Math.min(fb.width, t.grid!.cols), Math.min(fb.height, t.grid!.rows));
  });

  return stage.dispose;
};

export default mount;
