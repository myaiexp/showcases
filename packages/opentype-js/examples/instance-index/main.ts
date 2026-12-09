// getInstanceIndex({wght}) is the index of an exact match among the named instances, else -1
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Only the weights the font names (200, 300 … 800) match; anything in between returns -1.' });
  const font = opentype.parse(await fontFile('Changa Variable'));
  const variation = font.variation!;
  let wght = 300;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const coords = { wght };
    const index = variation.getInstanceIndex(coords);
    const text = index >= 0 ? variation.getInstance(index)!.name.en! : 'No match';
    font.getPath(text, 0, 0, 1, { variation: { wght: 800 } }); // writes the varied advances before they are measured
    const size = Math.min(stage.height * 0.42, (stage.width - 30) / font.getAdvanceWidth(text, 1));
    font.getPath(text, 0, 0, size, { variation: coords }); // writes the varied advances before they are measured
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const path = font.getPath(text, x, 20 + size * 0.9, size, { variation: coords });
    path.fill = index >= 0 ? ACCENT : INK;
    path.draw(c);
    c.font = `${stage.preview ? 12 : 15}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillStyle = INK;
    c.fillText(`getInstanceIndex({ wght: ${wght} }) = ${index}`, stage.width / 2, stage.height - 70);
    // One tick per named instance, lit when it is the match.
    const count = variation.fvar()!.instances.length;
    for (let i = 0; i < count; i++) {
      const tx = stage.width / 2 + (i - (count - 1) / 2) * 30;
      c.fillStyle = i === index ? ACCENT : '#3a4050';
      c.beginPath();
      c.arc(tx, stage.height - 36, i === index ? 9 : 6, 0, Math.PI * 2);
      c.fill();
    }
  };

  render();
  if (stage.preview) stage.every(450, (i) => ((wght = 200 + ((i + 1) % 25) * 25), render()));
  stage.slider('wght', { min: 200, max: 800, step: 25, value: wght, onInput: (v) => ((wght = v), render()) });
  return stage.dispose;
};

export default mount;
