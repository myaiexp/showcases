// unionBoxes, expandBox, lengthToPx and parseLength: a padded box round the ink, sized by a typed length
import { expandBox, lengthToPx, parseLength, type TegakiLength, type TegakiPlugin, TegakiEngine, unionBoxes } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const padded = (padding: TegakiLength): TegakiPlugin => ({
  name: 'padded-box',
  // The box has to fit on the canvas: reserve the padding (an em length grows with the font).
  bounds: ({ strokes, fontSize }) => expandBox(unionBoxes(strokes.map((s) => s.path.bounds())), lengthToPx(padding, fontSize) + 4),
  underlay({ ctx, frame, fontSize }) {
    const ink = unionBoxes(frame.strokes.map((s) => s.path.bounds()));
    if (!ink) return;
    const wide = expandBox(ink, lengthToPx(padding, fontSize)); // bare numbers are em; '20px' is pixels
    ctx.fillStyle = 'rgba(80, 140, 255, 0.14)';
    ctx.strokeStyle = '#5f8dff';
    ctx.setLineDash([6, 4]);
    ctx.fillRect(wide.minX, wide.minY, wide.maxX - wide.minX, wide.maxY - wide.minY);
    ctx.strokeRect(wide.minX, wide.minY, wide.maxX - wide.minX, wide.maxY - wide.minY);
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; // the union itself
    ctx.strokeRect(ink.minX, ink.minY, ink.maxX - ink.minX, ink.maxY - ink.minY);
  },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Try 0.4, 0.4em, 30px or 1em. Em lengths follow the font size; px ones do not. Anything that is not a length counts as 0.' });
  const box = stage.pane();
  const fontSize = stage.preview ? 54 : 110;
  box.style.fontSize = `${fontSize}px`;

  const engine = stage.own(
    new TegakiEngine(box, { text: 'Boxed', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 1.2 }, plugins: [padded('0.2em')] }),
  );

  function use(text: string): void {
    const parsed = parseLength(text.trim() === '' ? undefined : /^-?[\d.]+$/.test(text.trim()) ? Number(text) : text.trim());
    const length = (parsed ? (parsed.unit ? `${parsed.value}${parsed.unit}` : parsed.value) : 0) as TegakiLength;
    engine.update({ plugins: [padded(length)] });
    stage.info(`parseLength(${JSON.stringify(text)}) → ${JSON.stringify(parsed) ?? 'undefined'}\nlengthToPx(${JSON.stringify(length)}, ${fontSize}) → ${lengthToPx(length, fontSize).toFixed(1)} px`);
    stage.say(`expandBox(unionBoxes(boxes), lengthToPx('${length}', fontSize))`);
  }
  use('0.2em');

  stage.text('padding', { value: '0.2em', on: 'input', size: 8, onChange: use });
  if (stage.preview) stage.every(2200, (i) => use(['0.1em', '8px', '0.3em', '20px'][i % 4]!));

  return stage.dispose;
};

export default mount;
