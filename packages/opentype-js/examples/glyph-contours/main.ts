// glyph.getContours() groups a TrueType glyph's points by contour
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One colour per contour. Filled dots sit on the curve, hollow squares are quadratic control points.' });
  const font = opentype.parse(await fontFile('Roboto Black'));
  let char = 'B';

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(char);
    const size = stage.height * 0.8;
    const scale = size / font.unitsPerEm;
    const x = (stage.width - glyph.advanceWidth * scale) / 2;
    const y = stage.height * 0.78;
    const faint = glyph.getPath(x, y, size, { fill: INK });
    c.globalAlpha = 0.12;
    faint.draw(c);
    c.globalAlpha = 1;
    const contours = glyph.getContours();
    contours.forEach((points, i) => {
      const color = `hsl(${(i * 83 + 190) % 360}, 80%, 62%)`;
      const at = (p: { x: number; y: number }): [number, number] => [x + p.x * scale, y - p.y * scale];
      c.strokeStyle = color;
      c.lineWidth = 1.5;
      c.beginPath();
      points.forEach((p, k) => (k === 0 ? c.moveTo(...at(p)) : c.lineTo(...at(p))));
      c.closePath();
      c.stroke();
      for (const p of points) {
        const [px, py] = at(p);
        c.fillStyle = color;
        c.beginPath();
        if (p.onCurve) {
          c.arc(px, py, 3.5, 0, Math.PI * 2);
          c.fill();
        } else {
          c.rect(px - 3, py - 3, 6, 6);
          c.fillStyle = '#12151b';
          c.fill();
          c.stroke();
        }
      }
    });
    c.fillStyle = INK;
    c.font = `${stage.preview ? 11 : 14}px ui-monospace, monospace`;
    c.textAlign = 'left';
    c.fillText(`${contours.length} contours, ${glyph.points!.length} points`, 10, stage.height - 12);
  };

  render();
  if (stage.preview) stage.every(1300, (i) => ((char = 'B8gaQ%'[(i + 1) % 6]!), render()));
  stage.text('Glyph', { value: char, onChange: (v) => ((char = v.slice(-1) || 'B'), render()) });
  return stage.dispose;
};

export default mount;
