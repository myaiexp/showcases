// the engine wraps to its container's width and re-lays the strokes out when the width changes
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The dashed box is the container: change its width and the lines re-wrap.' });
  const container = stage.pane({ align: 'start' });
  container.style.fontSize = stage.preview ? '26px' : '48px';
  container.style.outline = '1px dashed #8a8f9c';
  container.style.outlineOffset = '-1px';
  container.style.margin = '0 auto 0 0';
  stage.own(
    new TegakiEngine(container, {
      text: 'Tegaki wraps its handwriting to the width of its container, one word at a time.',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true },
    }),
  );

  const setWidth = (pct: number): void => {
    container.style.width = `${pct}%`;
    stage.say(`container.style.width = '${Math.round(pct)}%'`);
  };
  stage.slider('container width (%)', { min: 25, max: 100, step: 1, value: 100, onInput: setWidth });
  setWidth(100);

  // A card has no slider: it sweeps the width itself.
  if (stage.preview) stage.every(120, (i) => setWidth(62 + 38 * Math.sin(i / 16)));
  return stage.dispose;
};

export default mount;
