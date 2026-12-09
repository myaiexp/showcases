// variation.set(coords) changes the default; a variation option on one call overrides it
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The top line passes variation on its own call, so set() cannot move it. The bottom line takes the font default that set() changes.' });
  const font = opentype.parse(await fontFile('Changa Variable'));
  const variation = font.variation!;
  let wght = 800;
  let before = JSON.stringify(variation.get());
  let after = before;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const text = 'Weight';
    const size = Math.min(stage.height * (stage.preview ? 0.22 : 0.26), stage.width / 4.6);
    font.getPath(text, 0, 0, size, { variation: { wght: 800 } }); // writes the varied advances before they are measured
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const path = font.getPath(text, x, 16 + size, size, { variation: { wght: 200 } });
    path.fill = GUIDE;
    path.draw(c);
    const second = font.getPath(text, x, 24 + size * 2.2, size);
    second.fill = ACCENT;
    second.draw(c);
    c.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
    c.fillStyle = GUIDE;
    c.textAlign = 'left';
    if (!stage.preview) {
      c.fillText('{ variation: { wght: 200 } } on the call', 10, stage.height - 76);
      c.fillStyle = ACCENT;
      c.fillText('no option: the font default from variation.get()', 10, stage.height - 58);
    }
    c.fillStyle = INK;
    c.fillText(`get() before: ${before}`, 10, stage.height - (stage.preview ? 22 : 34));
    c.fillText(`get() after set({ wght: ${wght} }): ${after}`, 10, stage.height - (stage.preview ? 8 : 14));
  };

  const apply = (w: number) => {
    wght = w;
    before = JSON.stringify(variation.get());
    variation.set({ wght });
    after = JSON.stringify(variation.get());
    render();
  };

  apply(wght);
  if (stage.preview) stage.every(1400, (i) => apply([200, 500, 800][(i + 1) % 3]!));
  stage.slider('wght', { min: 200, max: 800, step: 1, value: wght, onInput: apply });
  return stage.dispose;
};

export default mount;
