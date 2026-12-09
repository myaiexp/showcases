// glyph.toDOMElement() makes an SVG <path> from a glyph; toPathData and toSVG give the strings
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const SVG = 'http://www.w3.org/2000/svg';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { svg: true, hint: 'The glyph path is in font units, y up. toPathData flips it upright by default, so the raw glyph needs only a scale and a move.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  const svg = stage.svg!;
  const panel = stage.panel();
  let char = 'R';

  const render = () => {
    const glyph = font.charToGlyph(char);
    glyph.path.fill = INK;
    const size = stage.height * 0.7;
    const scale = size / font.unitsPerEm;
    const el = glyph.toDOMElement();
    // Default flipY mirrors about the glyph's own bounding box: it spans yMin…yMax, y down.
    const x = (stage.width - glyph.advanceWidth * scale) / 2;
    el.setAttribute('transform', `translate(${x} ${stage.height * 0.1 - glyph.yMin! * scale}) scale(${scale})`);
    const caption = document.createElementNS(SVG, 'text');
    caption.setAttribute('x', String(stage.width / 2));
    caption.setAttribute('y', String(stage.height - 14));
    caption.setAttribute('fill', ACCENT);
    caption.setAttribute('text-anchor', 'middle');
    caption.setAttribute('font-size', stage.preview ? '11' : '14');
    caption.setAttribute('font-family', 'ui-monospace, monospace');
    caption.textContent = `d="${glyph.toPathData().slice(0, stage.preview ? 26 : 50)}…"`;
    svg.replaceChildren(el, caption);
    if (panel) {
      panel.textContent = `toPathData():\n${glyph.toPathData()}\n\ntoSVG():\n${glyph.toSVG()}\n\ntoDOMElement().outerHTML:\n${new XMLSerializer().serializeToString(glyph.toDOMElement())}`;
    }
  };

  render();
  if (stage.preview) stage.every(1300, (i) => ((char = 'RgS@aQ'[(i + 1) % 6]!), render()));
  stage.text('Glyph', { value: char, onChange: (v) => ((char = v.slice(-1) || 'R'), render()) });
  return stage.dispose;
};

export default mount;
