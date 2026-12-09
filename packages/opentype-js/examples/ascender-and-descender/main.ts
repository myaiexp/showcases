// A crafted font's unitsPerEm, ascender and descender as guide lines: the sliders rebuild the Font
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { makeSampleGlyphs } from '../../shared/sample-font.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The glyph outlines never change: only the numbers around them. Ascender and descender set the line box, unitsPerEm the grid they sit on.' });
  const g = stage.ctx;
  let unitsPerEm = 1000;
  let ascender = 800;
  let descender = -200;
  const text = 'PIXEL 01';

  function draw() {
    // Rebuild the Font with the new metrics: the same glyph list, different numbers.
    const font = new opentype.Font({ familyName: 'MetricsLab', styleName: 'Regular', unitsPerEm, ascender, descender, glyphs: makeSampleGlyphs() });
    font.kerningPairs = {};
    stage.clear();
    const size = Math.min(stage.height * (stage.preview ? 0.3 : 0.36), (stage.width * 0.8) / font.getAdvanceWidth(text, 1));
    const x = (stage.width - font.getAdvanceWidth(text, size)) / 2;
    const baseline = stage.height * 0.5 + size * 0.2;
    const scale = size / font.unitsPerEm;
    const top = baseline - font.ascender * scale;
    const bottom = baseline - font.descender * scale;

    g.fillStyle = 'rgba(90,209,255,0.10)';
    g.fillRect(x - 10, top, font.getAdvanceWidth(text, size) + 20, bottom - top);
    g.fillStyle = INK;
    {
      const p = font.getPath(text, x, baseline, size);
      p.fill = INK;
      p.draw(g);
    }

    g.font = '12px ui-monospace, monospace';
    const lines: [string, number, string][] = [
      [`ascender ${font.ascender}`, top, ACCENT],
      ['baseline 0', baseline, INK],
      [`descender ${font.descender}`, bottom, ACCENT],
    ];
    for (const [label, y, color] of lines) {
      g.strokeStyle = color;
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(10, y);
      g.lineTo(stage.width - 10, y);
      g.stroke();
      if (!stage.preview) g.fillText(label, 14, y - 4);
    }
    if (stage.preview) return;
    g.fillStyle = GUIDE;
    g.fillText(`unitsPerEm ${font.unitsPerEm}  ·  line box ${font.ascender - font.descender} units = ${((font.ascender - font.descender) * scale).toFixed(0)} px`, 14, stage.height - 12);
  }

  if (stage.preview) {
    stage.frame((t) => {
      ascender = Math.round(800 + 300 * Math.sin(t / 700));
      descender = -Math.round(200 + 150 * Math.sin(t / 900 + 1));
      draw();
    });
  } else {
    draw();
    stage.slider('unitsPerEm', { min: 500, max: 2000, step: 50, value: unitsPerEm, onInput: (v) => { unitsPerEm = v; draw(); } });
    stage.slider('ascender', { min: 300, max: 1400, step: 10, value: ascender, onInput: (v) => { ascender = v; draw(); } });
    stage.slider('descender', { min: -800, max: 0, step: 10, value: descender, onInput: (v) => { descender = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
