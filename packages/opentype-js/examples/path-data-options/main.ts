// toPathData({ decimalPlaces, optimize }) trades string length against precision
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The letters are 30px paths turned into path data and read back magnified ×8: fewer decimalPlaces bends the curves.' });
  const font = opentype.parse(await fontFile('Abril Fatface'));
  const panel = stage.panel();
  let places = 2;
  let optimize = true;
  let text = 'sag';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const source = font.getPath(text, 0, 0, 30);
    const d = source.toPathData({ decimalPlaces: places, optimize, flipY: false });
    // Read the string back in, at 8x, to see what the rounding did.
    const zoom = Math.min(8, (stage.width - 20) / Math.max(font.getAdvanceWidth(text, 30), 1));
    const back = opentype.Path.fromSVG(d, { flipY: false, decimalPlaces: 6, scale: zoom, x: (stage.width - font.getAdvanceWidth(text, 30) * zoom) / 2, y: stage.height * 0.55 });
    back.fill = null;
    back.stroke = INK;
    back.strokeWidth = 1.5;
    back.draw(c);
    for (const cmd of back.commands) {
      if ('x' in cmd) {
        c.fillStyle = GUIDE;
        c.fillRect(cmd.x - 1.5, cmd.y - 1.5, 3, 3);
      }
    }
    c.fillStyle = ACCENT;
    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'center';
    c.fillText(stage.preview ? `places ${places}  optimize ${optimize}  ${d.length} chars` : `decimalPlaces ${places}  optimize ${optimize}  ->  ${d.length} chars`, stage.width / 2, stage.height - 14);
    if (panel) panel.textContent = d;
  };

  render();
  if (stage.preview) {
    stage.every(1200, (i) => {
      places = [0, 1, 2, 4][(i + 1) % 4]!;
      optimize = (i + 1) % 8 < 4;
      render();
    });
  }
  stage.text('Text', { value: text, onChange: (v) => ((text = v || ' '), render()) });
  stage.slider('decimalPlaces', { min: 0, max: 4, step: 1, value: places, onInput: (v) => ((places = v), render()) });
  stage.toggle('optimize', { checked: optimize, onChange: (v) => ((optimize = v), render()) });
  return stage.dispose;
};

export default mount;
