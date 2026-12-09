// glyph.getMetrics(): leftSideBearing and rightSideBearing as bars either side of the ink
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Cyan: leftSideBearing, amber: rightSideBearing. A negative bearing means the ink overhangs the advance.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  let char = 'a';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(char);
    const m = glyph.getMetrics();
    const size = stage.height * 0.62;
    const scale = size / font.unitsPerEm;
    const x = (stage.width - glyph.advanceWidth * scale) / 2;
    const y = stage.height * 0.68;
    // The advance box.
    c.fillStyle = 'rgba(255,255,255,0.06)';
    c.fillRect(x, y - size * 0.8, glyph.advanceWidth * scale, size * 1.0);
    glyph.draw(c, x, y, size, { fill: INK });
    const bar = (from: number, to: number, color: string) => {
      c.fillStyle = color;
      c.fillRect(x + from * scale, y + size * 0.12, (to - from) * scale, 10);
    };
    bar(0, m.leftSideBearing, GUIDE);
    bar(m.xMax, glyph.advanceWidth, ACCENT);
    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillStyle = GUIDE;
    c.fillText(`lsb ${m.leftSideBearing}`, stage.width / 2 - 70, stage.height - 14);
    c.fillStyle = ACCENT;
    c.fillText(`rsb ${m.rightSideBearing}`, stage.width / 2 + 70, stage.height - 14);
    c.fillStyle = INK;
    c.fillText(`advance ${glyph.advanceWidth}`, stage.width / 2, stage.height - 14);
  };

  render();
  if (stage.preview) stage.every(1200, (i) => ((char = 'aTjflo'[(i + 1) % 6]!), render()));
  stage.text('Glyph', { value: char, onChange: (v) => ((char = v.slice(-1) || 'a'), render()) });
  return stage.dispose;
};

export default mount;
