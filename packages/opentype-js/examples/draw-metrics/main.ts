// Font.drawMetrics draws each glyph's origin, bounding box and advance width as measurement lines
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const WORDS = ['Typo', 'Hxg', 'Jam', 'Quay'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { paper: true, hint: 'Black: the origin. Blue: the glyph bounding box. Green: the advance width, where the next glyph starts.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Fira Sans'));
  let text = WORDS[0]!;
  let size = 150;

  function render() {
    stage.clear();
    const fontSize = Math.min(size, (stage.width * 0.86) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, fontSize)) / 2;
    const y = stage.height * 0.5 + fontSize * 0.3;
    g.globalAlpha = 0.25;
    font.draw(g, text, x, y, fontSize);
    g.globalAlpha = 1;
    font.drawMetrics(g, text, x, y, fontSize);
  }

  if (stage.preview) {
    let n = 0;
    stage.every(1600, () => {
      text = WORDS[++n % WORDS.length]!;
      render();
    });
    render();
  } else {
    render();
    stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; render(); } });
    stage.slider('Font size', { min: 40, max: 320, step: 1, value: size, onInput: (v) => { size = v; render(); } });
  }
  return stage.dispose;
};

export default mount;
