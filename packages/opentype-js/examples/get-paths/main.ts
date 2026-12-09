// Font.getPaths returns one Path per glyph, so each letter can be coloured and moved on its own
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One Path per glyph: ligatures count as one, spaces as an empty Path.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Abril Fatface'));
  let text = 'Separate paths';
  let amp = 12;

  const size = () => Math.min(stage.height * 0.4, (stage.width * 0.88) / font.getAdvanceWidth(text, 1));

  stage.frame((t) => {
    stage.clear();
    const fontSize = size();
    const x = (stage.width - font.getAdvanceWidth(text, fontSize)) / 2;
    const paths = font.getPaths(text, x, stage.height * 0.58, fontSize);
    paths.forEach((path, i) => {
      // Each glyph is its own Path: give it a hue and shift it by its own sine.
      path.fill = `hsl(${(i * 28 + t / 20) % 360} 80% 66%)`;
      g.save();
      g.translate(0, Math.sin(t / 400 + i * 0.6) * amp * (fontSize / 100));
      path.draw(g);
      g.restore();
    });
  });

  stage.text('Text', { value: text, onChange: (v) => (text = v || ' ') });
  stage.slider('Bob', { min: 0, max: 40, step: 1, value: amp, onInput: (v) => (amp = v) });
  return stage.dispose;
};

export default mount;
