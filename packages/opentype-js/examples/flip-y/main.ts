// toPathData({ flipY, flipYBase }): which combinations stand upright in SVG's y-down space
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, INK } from '../../shared/stage.ts';

const SVG = 'http://www.w3.org/2000/svg';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { svg: true, height: 360, hint: 'Raw glyph paths are y-up font units; getPath results are already y-down pixels. Flip the first kind once, the second not at all.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  const svg = stage.svg!;
  const panel = stage.panel();
  let char = 'g';

  const render = () => {
    const glyph = font.charToGlyph(char);
    const cols = stage.preview ? 2 : 4;
    const cw = stage.width / cols;
    const ch = stage.preview ? stage.height / 2 : stage.height;
    const size = Math.min(cw, ch) * (stage.preview ? 0.62 : 0.8);
    const s = size / font.unitsPerEm;
    const flipped = font.getPath(char, 0, 0, size);
    const cells: { label: string; d: string; ok: boolean; place: (top: number) => number }[] = [
      { label: 'raw, flipY default', d: glyph.path.toPathData(), ok: true, place: (top) => top - glyph.yMin! * s },
      { label: 'raw, flipY: false', d: glyph.path.toPathData({ flipY: false }), ok: false, place: (top) => top - glyph.yMin! * s },
      { label: 'raw, flipYBase: ascender', d: glyph.path.toPathData({ flipYBase: font.ascender }), ok: true, place: (top) => top - (font.ascender - glyph.yMax!) * s },
      { label: 'getPath, flipY default', d: flipped.toPathData(), ok: false, place: (top) => top + glyph.yMax! * s },
    ];
    const nodes: Element[] = [];
    cells.forEach((cell, i) => {
      const x = (i % cols) * cw;
      const y = Math.floor(i / cols) * ch;
      const path = document.createElementNS(SVG, 'path');
      path.setAttribute('d', cell.d);
      path.setAttribute('fill', cell.ok ? INK : ACCENT);
      const scale = i === 3 ? 1 : s;
      path.setAttribute('transform', `translate(${x + (cw - glyph.advanceWidth * s) / 2} ${y + cell.place(ch * (stage.preview ? 0.1 : 0.28))}) scale(${scale})`);
      const label = document.createElementNS(SVG, 'text');
      label.setAttribute('x', String(x + cw / 2));
      label.setAttribute('y', String(y + ch - 10));
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('fill', cell.ok ? INK : ACCENT);
      label.setAttribute('font-size', stage.preview ? '9' : '12');
      label.setAttribute('font-family', 'ui-monospace, monospace');
      label.textContent = cell.label;
      nodes.push(path, label);
    });
    svg.replaceChildren(...nodes);
    if (panel) panel.textContent = cells.map((cell) => `${cell.label}:\n${cell.d.slice(0, 110)}…`).join('\n\n');
  };

  render();
  if (stage.preview) stage.every(1500, (i) => ((char = 'gRSa'[(i + 1) % 4]!), render()));
  stage.text('Glyph', { value: char, onChange: (v) => ((char = v.slice(-1) || 'g'), render()) });
  return stage.dispose;
};

export default mount;
