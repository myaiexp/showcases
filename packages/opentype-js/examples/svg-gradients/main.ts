// Gradient-filled SVG glyphs: draw them once svgImages.getAsync has decoded each one
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage, GUIDE } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Gradients and transforms live inside each glyph’s SVG document: the library hands back a decoded image.' });
  const font = opentype.parse(await fontFile('SVG Gradient Test'));
  const glyphs = [...'\u{1F465}\u{1F46B}\u{1F4AB}\u{1F64F}'].map((ch) => font.charToGlyph(ch));
  await Promise.all(glyphs.map((g) => font.svgImages.getAsync(g.index)));
  if (stage.disposed) return stage.dispose;
  let size = 130;
  let calm = false;

  stage.frame((t) => {
    const c = stage.ctx;
    stage.clear();
    const s = Math.min(size, stage.width / 2.3, stage.height / 2.3);
    glyphs.forEach((g, i) => {
      const cx = stage.width / 2 + ((i % 2) - 0.5) * s * 1.2;
      const cy = stage.height / 2 + (Math.floor(i / 2) - 0.5) * s * 1.15;
      const bob = calm ? 0 : Math.sin(t / 600 + i * 1.6) * s * 0.06;
      const scale = s / font.unitsPerEm;
      g.draw(c, cx - g.advanceWidth * scale * 0.5, cy + s * 0.35 + bob, s, {}, font);
    });
    c.fillStyle = GUIDE;
    c.font = '12px ui-monospace, monospace';
    c.textAlign = 'center';
    c.fillText(`${glyphs.length} SVG glyphs, getAsync(${glyphs.map((g) => g.index).join(', ')})`, stage.width / 2, stage.height - 10);
  });

  stage.slider('Size', { min: 60, max: 260, step: 1, value: size, onInput: (v) => (size = v) });
  stage.toggle('Still', { checked: calm, onChange: (v) => (calm = v) });
  return stage.dispose;
};

export default mount;
