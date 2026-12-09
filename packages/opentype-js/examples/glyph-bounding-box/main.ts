// glyph.getBoundingBox() is the tight box of the curves, y-up font units
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The box hugs the curves (not the control points), so round letters sit just inside the box lines.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  let char = 'S';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(char);
    const size = stage.height * 0.68;
    const scale = size / font.unitsPerEm;
    const x = (stage.width - glyph.advanceWidth * scale) / 2;
    const y = stage.height * 0.74;
    glyph.draw(c, x, y, size, { fill: INK });
    const box = glyph.getBoundingBox();
    c.strokeStyle = GUIDE;
    c.lineWidth = 1.5;
    c.strokeRect(x + box.x1 * scale, y - box.y2 * scale, (box.x2 - box.x1) * scale, (box.y2 - box.y1) * scale);
    c.fillStyle = ACCENT;
    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillText(`x1 ${box.x1}  y1 ${box.y1}  x2 ${box.x2}  y2 ${box.y2}`, stage.width / 2, stage.height - 12);
  };

  render();
  if (stage.preview) stage.every(1200, (i) => ((char = 'SgjAQ@'[(i + 1) % 6]!), render()));
  stage.text('Glyph', { value: char, onChange: (v) => ((char = v.slice(-1) || 'S'), render()) });
  return stage.dispose;
};

export default mount;
