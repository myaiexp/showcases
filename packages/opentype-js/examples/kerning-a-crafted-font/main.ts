// font.kerningPairs on a crafted font (no GPOS): one 'left,right' glyph-index key pulls a pair together
import type { Mount } from '@/types.ts';
import { makeSampleFont } from '../../shared/sample-font.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No GPOS table here: getKerningValue falls back to font.kerningPairs, keyed by "leftIndex,rightIndex" in font units.' });
  const g = stage.ctx;
  const font = makeSampleFont();
  const text = 'AVAVA';
  const A = font.charToGlyph('A');
  const V = font.charToGlyph('V');
  const key = `${A.index},${V.index}`;
  let value = -150;

  function draw() {
    // The one line that matters: the pair A,V gets a value in font units added to A's advance.
    font.kerningPairs[key] = value;
    stage.clear();
    const size = Math.min(stage.height * 0.3, (stage.width * 0.8) / font.getAdvanceWidth(text, 1, { kerning: false }));
    const scale = size / font.unitsPerEm;
    const x = (stage.width - font.getAdvanceWidth(text, size, { kerning: false })) / 2;
    const y1 = stage.height * 0.38;
    const y2 = stage.height * 0.78;

    {

      const p = font.getPath(text, x, y1, size, { kerning: false });

      p.fill = INK;

      p.draw(g);

    }
    {
      const p = font.getPath(text, x, y2, size, { kerning: true });
      p.fill = ACCENT;
      p.draw(g);
    }

    // The gap between the first A and V, with and without the pair.
    g.font = '12px ui-monospace, monospace';
    g.fillStyle = GUIDE;
    const gap = font.getKerningValue(A, V) * scale;
    g.fillText(`font.getKerningValue(A, V) = ${font.getKerningValue(A, V)} units (${gap.toFixed(1)} px)`, 14, 20);
    g.fillText('kerning: false', 14, y1 + 22);
    g.fillText('kerning: true', 14, y2 + 22);
    g.strokeStyle = GUIDE;
    const xv = x + 700 * scale;
    for (const [y, dx] of [[y1, 0], [y2, gap]] as const) {
      g.beginPath();
      g.moveTo(xv + dx, y - size * 0.8);
      g.lineTo(xv + dx, y);
      g.stroke();
    }
  }

  if (stage.preview) {
    stage.frame((t) => {
      value = -Math.round(150 + 140 * Math.sin(t / 600));
      draw();
    });
  } else {
    draw();
    stage.slider('A,V kern', { min: -400, max: 200, step: 10, value, onInput: (v) => { value = v; draw(); } });
  }
  return stage.dispose;
};

export default mount;
