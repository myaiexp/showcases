// A composite glyph is made of components {glyphIndex, dx, dy}: letter plus accent
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type an accented letter. Each component is a whole glyph of the font, moved by its dx and dy.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  const colors = [INK, ACCENT, GUIDE];
  let char = 'À';
  let spread = -1;

  stage.frame((t) => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(char);
    // Components are filled in when the path is first read.
    void glyph.path;
    const size = stage.height * (stage.preview ? 0.5 : 0.6);
    const scale = size / font.unitsPerEm;
    const k = stage.preview ? 0 : spread >= 0 ? spread : 0.5 - 0.5 * Math.cos(t / 800);
    const x = (stage.width - glyph.advanceWidth * scale) / 2;
    const y = stage.height * (stage.preview ? 0.82 : 0.8);
    c.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    c.textAlign = 'left';
    if (!glyph.isComposite) {
      glyph.draw(c, x, y, size, { fill: INK });
      c.fillStyle = ACCENT;
      if (!stage.preview) c.fillText(`${char}: not a composite (glyph ${glyph.index})`, 10, 20);
      return;
    }
    glyph.components!.forEach((comp, i) => {
      const part = font.glyphs.get(comp.glyphIndex);
      const lift = i * k * size * 0.45;
      part.draw(c, x + comp.dx * scale, y - comp.dy * scale - lift, size, { fill: colors[i % 3]! });
      if (stage.preview) return;
      c.fillStyle = colors[i % 3]!;
      c.fillText(`component ${i}: glyph ${comp.glyphIndex}  dx ${comp.dx} dy ${comp.dy}`, 10, 20 + i * 16);
    });
  });

  if (stage.preview) stage.every(2200, (i) => (char = 'ÀÅéñÖç'[(i + 1) % 6]!));
  stage.text('Glyph', { value: char, onChange: (v) => (char = v.slice(-1) || 'A') });
  stage.slider('Spread', { min: -0.01, max: 1, step: 0.01, value: -0.01, format: (v) => (v < 0 ? 'auto' : v.toFixed(2)), onInput: (v) => (spread = v < 0 ? -1 : v) });
  return stage.dispose;
};

export default mount;
