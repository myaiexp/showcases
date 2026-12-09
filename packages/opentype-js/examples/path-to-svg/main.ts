// path.toSVG() is markup as a string; path.toDOMElement() is the same <path> as a node
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { svg: true, hint: 'getPath output is already in pixels, so both calls pass flipY: false.' });
  const font = opentype.parse(await fontFile('Abril Fatface'));
  const svg = stage.svg!;
  const panel = stage.panel();
  let text = 'SVG';

  const render = () => {
    const size = Math.min(stage.height * 0.55, (stage.width - 30) / Math.max(font.getAdvanceWidth(text, 1), 0.1));
    const path = font.getPath(text, (stage.width - font.getAdvanceWidth(text, size)) / 2, stage.height / 2 + size * 0.3, size);
    path.fill = INK;
    path.stroke = ACCENT;
    path.strokeWidth = 1.5;
    // A real SVG node, ready to append: its fill and stroke come from the Path properties.
    svg.replaceChildren(path.toDOMElement({ flipY: false, decimalPlaces: 1 }));
    if (panel) panel.textContent = path.toSVG({ flipY: false, decimalPlaces: 1 });
  };

  render();
  if (stage.preview) stage.every(1200, (i) => ((text = ['SVG', 'path', 'Abril', 'DOM'][(i + 1) % 4]!), render()));
  stage.text('Text', { value: text, onChange: (v) => ((text = v || ' '), render()) });
  return stage.dispose;
};

export default mount;
