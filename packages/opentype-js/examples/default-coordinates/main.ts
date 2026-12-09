// activateDefaultVariation() resets the font's default render options to the default instance
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The word is drawn with no variation option, so it follows whatever the font’s defaults currently are.' });
  const font = opentype.parse(await fontFile('Changa Variable'));
  const variation = font.variation!;
  let note = 'font loaded';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.height * 0.4, stage.width / 4.4);
    const text = 'Default';
    font.getPath(text, 0, 0, size); // writes the varied advances before they are measured
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    // No variation option here: the font's own defaultRenderOptions.variation applies.
    const path = font.getPath(text, x, 20 + size * 0.85, size);
    path.fill = INK;
    path.draw(c);
    c.font = `${stage.preview ? 10 : 13}px ui-monospace, monospace`;
    c.textAlign = 'left';
    const lines = [
      ['get()', JSON.stringify(variation.get())],
      [stage.preview ? 'getDefaultCoordinates' : 'getDefaultCoordinates()', JSON.stringify(variation.getDefaultCoordinates())],
      [stage.preview ? 'getDefaultInstanceIndex' : 'getDefaultInstanceIndex()', String(variation.getDefaultInstanceIndex())],
    ];
    lines.forEach(([k, v], i) => {
      const y = stage.height - 80 + i * 20;
      c.fillStyle = INK;
      c.fillText(k!, 14, y);
      c.fillStyle = ACCENT;
      c.fillText(v!, stage.preview ? stage.width - 70 : stage.width / 2 + 90, y);
    });
    c.fillStyle = ACCENT;
    c.textAlign = 'center';
    c.fillText(note, stage.width / 2, stage.height - 10);
  };

  const heavy = (w: number) => {
    variation.set({ wght: w });
    note = `set({ wght: ${w} })`;
    render();
  };
  const reset = () => {
    variation.activateDefaultVariation();
    note = 'activateDefaultVariation()';
    render();
  };

  render();
  if (stage.preview) stage.every(1500, (i) => (i % 2 === 0 ? heavy(800) : reset()));
  stage.button('set wght 800', { onClick: () => heavy(800) });
  stage.button('set wght 500', { onClick: () => heavy(500) });
  stage.button('activateDefaultVariation()', { onClick: reset });
  return stage.dispose;
};

export default mount;
