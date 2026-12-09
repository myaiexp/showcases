// Text set around a spinning circle: forEachGlyph's pen positions bent into angles
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460, hint: 'forEachGlyph lays the line out with kerning; each glyph is then drawn rotated to its spot on the ring.' });
  const font = opentype.parse(await fontFile('Fira Sans'));
  let outer = 'OPENTYPE.JS · GLYPHS ON A RING · KERNED AND SPACED · ';
  let inner = 'letterforms in the browser · ';
  let speed = 1;

  /** Draws `text` once around a circle of `radius`, glyph by glyph, starting at angle `start`. */
  function ring(text: string, radius: number, start: number, color: string): void {
    const c = stage.ctx;
    // Pick the size whose advance width is exactly the circumference.
    const size = (2 * Math.PI * radius) / font.getAdvanceWidth(text, 1);
    const cx = stage.width / 2;
    const cy = stage.height / 2;
    // forEachGlyph walks the line as getPath would, handing each glyph its pen x (with kerning).
    font.forEachGlyph(text, 0, 0, size, { kerning: true, features: { liga: true, rlig: true } }, (glyph, x, _y, fontSize) => {
      const middle = x + (glyph.advanceWidth * fontSize) / font.unitsPerEm / 2;
      const angle = start + middle / radius;
      c.save();
      c.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      // A quarter turn more stands the glyph up with its top pointing away from the centre.
      c.rotate(angle + Math.PI / 2);
      // Draw the glyph centred on its spot, baseline on the circle.
      glyph.getPath(-(middle - x), 0, fontSize, { fill: color }, font).draw(c);
      c.restore();
    });
  }

  stage.frame((t) => {
    stage.clear();
    const r = Math.min(stage.width, stage.height) * 0.42;
    const spin = (t / 9000) * speed;
    ring(outer, r, -spin, INK);
    ring(inner, r * 0.62, spin * 1.6, ACCENT);
    stage.ctx.strokeStyle = GUIDE;
    stage.ctx.globalAlpha = 0.25;
    stage.ctx.beginPath();
    stage.ctx.arc(stage.width / 2, stage.height / 2, r * 0.3, 0, Math.PI * 2);
    stage.ctx.stroke();
    stage.ctx.globalAlpha = 1;
  });

  stage.text('Outer', { value: outer, onChange: (v) => (outer = v || ' ') });
  stage.text('Inner', { value: inner, onChange: (v) => (inner = v || ' ') });
  stage.slider('Speed', { min: 0, max: 4, step: 0.1, value: speed, onInput: (v) => (speed = v) });
  return stage.dispose;
};

export default mount;
