// Glyph.getPath with xScale and yScale stretches each glyph from its font-unit outline
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'xScale and yScale are pixels per font unit. Glyph.getPath places one glyph; you advance the pen yourself, here with the scaled advanceWidth.' });
  const g = stage.ctx;
  const font = opentype.parse(await fontFile('Roboto Black'));
  let text = 'STRETCH';
  let sx = 1;
  let sy = 1;

  function draw() {
    stage.clear();
    const base = Math.min(stage.height * 0.3, (stage.width * 0.7) / font.getAdvanceWidth(text, 1)) / font.unitsPerEm;
    const xScale = base * sx;
    const yScale = base * sy;
    const glyphs = font.stringToGlyphs(text);
    let x = (stage.width - glyphs.reduce((a, gl) => a + gl.advanceWidth * xScale, 0)) / 2;
    const y = stage.height * 0.5 + 700 * yScale * 0.5;
    glyphs.forEach((glyph, i) => {
      // Passing xScale/yScale replaces the scale that fontSize would give.
      const path = glyph.getPath(x, y, 72, { xScale, yScale });
      path.fill = i % 2 ? ACCENT : INK;
      path.draw(g);
      x += glyph.advanceWidth * xScale;
    });
    g.font = '12px ui-monospace, monospace';
    g.fillStyle = GUIDE;
    g.fillText(`xScale ${xScale.toFixed(4)}  yScale ${yScale.toFixed(4)}  (${sx.toFixed(2)} x, ${sy.toFixed(2)} y)`, 12, stage.height - 12);
  }

  if (stage.preview) {
    stage.frame((t) => {
      sx = 1 + 0.6 * Math.sin(t / 900);
      sy = 1 + 0.6 * Math.sin(t / 700 + 2);
      draw();
    });
  } else {
    draw();
    stage.text('Text', { value: text, onChange: (v) => { text = v || ' '; draw(); } });
    stage.slider('Stretch x', { min: 0.3, max: 2.2, step: 0.01, value: sx, onInput: (v) => { sx = v; draw(); } });
    stage.slider('Stretch y', { min: 0.3, max: 2.2, step: 0.01, value: sy, onInput: (v) => { sy = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
