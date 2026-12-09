// drawSVG: false skips the SVG table, so getPath draws the glyphs' own CFF outlines
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Top: default (drawSVG true). Bottom: drawSVG false, the monochrome outlines a renderer without SVG support would use.' });
  const font = opentype.parse(await fontFile('SVG Glyphs Test'));
  const text = ['\u{1F590}', '\u{1F590}\u{1F3FB}', '\u{1F590}\u{1F3FD}', '\u{1F590}\u{1F3FF}'];
  await Promise.all(text.flatMap((s) => font.stringToGlyphs(s)).map((g) => font.svgImages.getAsync(g.index)));
  if (stage.disposed) return stage.dispose;
  let swap = false;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const size = Math.min(stage.width / 5, stage.height * 0.36);
    const draw = (row: number, drawSVG: boolean) => {
      text.forEach((s, i) => {
        const x = (stage.width - size * 4) / 2 + i * size;
        const path = font.getPath(s, x, row === 0 ? stage.height * 0.4 : stage.height * 0.84 - 8, size, { drawSVG });
        path.fill = INK;
        path.draw(c);
      });
    };
    draw(0, !swap);
    draw(1, swap);
    if (stage.preview) return;
    c.fillStyle = ACCENT;
    c.font = '12px ui-monospace, monospace';
    c.textAlign = 'left';
    c.fillText(`drawSVG: ${!swap}`, 10, 18);
    c.fillText(`drawSVG: ${swap}`, 10, stage.height / 2 + 14);
  };

  render();
  if (stage.preview) stage.every(1500, () => ((swap = !swap), render()));
  stage.toggle('Swap rows', { checked: swap, onChange: (v) => ((swap = v), render()) });
  return stage.dispose;
};

export default mount;
