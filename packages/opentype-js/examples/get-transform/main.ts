// variation.getTransform(glyph, coords) returns the varied glyph; compare its points to the default's
import * as opentype from 'opentype.js';
import type { Mount } from '@/types.ts';
import { fontFile } from '../../shared/fonts.ts';
import { ACCENT, createStage, GUIDE, INK } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Cyan: the glyph at the default weight. Amber: getTransform at the chosen wght. The dots are the points that moved.' });
  const font = opentype.parse(await fontFile('Changa Variable'));
  const variation = font.variation!;
  let char = 'g';
  let wght = 800;
  let auto = stage.preview;

  const render = () => {
    const c = stage.ctx;
    stage.clear();
    const glyph = font.charToGlyph(char);
    // HVAR writes the new advance onto the original glyph too, so read each number straight away.
    const base = variation.getTransform(glyph, { wght: 200 });
    const baseAdvance = base.advanceWidth;
    const basePoints = base.points!.map((p) => ({ x: p.x, y: p.y }));
    const varied = variation.getTransform(glyph, { wght });
    const variedAdvance = varied.advanceWidth;
    const size = Math.min(stage.height * 0.7, 260);
    const scale = size / font.unitsPerEm;
    const x = (stage.width - baseAdvance * scale) / 2 - (stage.preview ? 0 : 60);
    const y = 24 + size * 0.8;

    const out = varied.getPath(x, y, size, { fill: ACCENT });
    c.globalAlpha = 0.9;
    out.draw(c);
    c.globalAlpha = 1;
    const ref = base.getPath(x, y, size);
    ref.fill = null;
    ref.stroke = GUIDE;
    ref.strokeWidth = 1.5;
    ref.draw(c);
    varied.points!.forEach((p, i) => {
      c.fillStyle = INK;
      c.beginPath();
      c.arc(x + p.x * scale, y - p.y * scale, 2.5, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.35)';
      c.beginPath();
      c.moveTo(x + basePoints[i]!.x * scale, y - basePoints[i]!.y * scale);
      c.lineTo(x + p.x * scale, y - p.y * scale);
      c.stroke();
    });
    c.fillStyle = INK;
    c.font = `${stage.preview ? 11 : 13}px ui-monospace, monospace`;
    c.textAlign = stage.preview ? 'center' : 'left';
    const tx = stage.preview ? stage.width / 2 : stage.width - 230;
    const ty = stage.preview ? stage.height - 26 : stage.height / 2 - 30;
    c.fillText(`wght ${Math.round(wght)}  (${varied.points!.length} points)`, tx, ty);
    c.fillText(`advanceWidth ${baseAdvance} -> ${variedAdvance}`, tx, ty + 20);
  };

  render();
  stage.frame((t) => {
    if (!auto) return;
    wght = 200 + 600 * (0.5 - 0.5 * Math.cos(t / 900));
    render();
  });
  stage.text('Glyph', { value: char, onChange: (v) => ((char = v.slice(-1) || 'g'), render()) });
  stage.slider('wght', { min: 200, max: 800, step: 1, value: wght, onInput: (v) => {
    auto = false;
    wght = v;
    render();
  } });
  return stage.dispose;
};

export default mount;
