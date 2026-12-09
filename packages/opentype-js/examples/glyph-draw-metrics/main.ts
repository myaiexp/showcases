// glyph.drawMetrics: black origin lines, blue bounding box, green advance width
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage, PAPER_INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { paper: true, hint: 'Black: the origin. Blue: xMin, xMax, yMin and yMax. Green: advanceWidth. Pick another glyph or size.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  let char = 'f';
  let scaleBy = 0.62;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(char);
    const size = stage.height * (stage.preview ? 0.4 : scaleBy);
    const x = (stage.width - glyph.advanceWidth * (size / font.unitsPerEm)) / 2;
    const y = stage.height * (stage.preview ? 0.62 : 0.7);
    glyph.draw(c, x, y, size, { fill: PAPER_INK });
    glyph.drawMetrics(c, x, y, size);
  };

  render();
  if (stage.preview) stage.every(1300, (i) => ((char = 'fgjQ@y'[(i + 1) % 6]!), render()));
  stage.text('Glyph', { value: char, onChange: (v) => ((char = v.slice(-1) || 'f'), render()) });
  stage.slider('Size', { min: 0.2, max: 0.8, step: 0.01, value: scaleBy, onInput: (v) => ((scaleBy = v), render()) });
  return stage.dispose;
};

export default mount;
