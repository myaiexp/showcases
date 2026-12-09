// Font.drawPoints marks every outline point: on-curve blue, off-curve red, over a faint fill
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage } from '../../shared/stage.ts';

const WORDS = ['Bézier', 'points', 'Roboto', 'Qurve'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { paper: true, hint: 'Blue dots lie on the outline, red ones are the quadratic control points that pull it (Roboto Black is TrueType).' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = WORDS[0]!;
  let size = 150;

  function render() {
    stage.clear();
    const fontSize = Math.min(size, (stage.width * 0.9) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, fontSize)) / 2;
    const y = stage.height * 0.5 + fontSize * 0.35;
    g.globalAlpha = 0.18;
    font.draw(g, text, x, y, fontSize);
    g.globalAlpha = 1;
    font.drawPoints(g, text, x, y, fontSize);
  }

  if (stage.preview) {
    let n = 0;
    stage.every(1700, () => (text = WORDS[++n % WORDS.length]!));
    stage.frame((t) => {
      size = 130 + 30 * Math.sin(t / 1100);
      render();
    });
  } else {
    render();
    stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; render(); } });
    stage.slider('Font size', { min: 40, max: 400, step: 1, value: size, onInput: (v) => { size = v; render(); } });
  }
  return stage.dispose;
};

export default mount;
