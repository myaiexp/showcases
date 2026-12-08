// A paint plugin where style is a function of progress: ink colour from how long ago the pen passed
import { type TegakiPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const WET = [70, 120, 255];
const DRY = [28, 32, 48];
const mix = (k: number): string => `rgb(${WET.map((w, i) => Math.round(w + (DRY[i]! - w) * k)).join(',')})`;

const dryingInk = (dryTime: number): TegakiPlugin => ({
  name: 'drying-ink',
  paint(s, next) {
    const { start, duration } = s.stroke;
    next({
      ...s,
      // Progress t along the stroke was reached at about start + duration * t.
      style: (t) => mix(Math.min(1, Math.max(0, (s.frame.time - (start + duration * t)) / dryTime))),
    });
  },
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The colour is recomputed every frame from the clock, so scrubbing or looping gives the same result at the same time.' });
  const box = stage.pane({ paper: true });
  box.style.fontSize = stage.preview ? '50px' : '110px';

  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'wet ink dries',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 1.5 },
      plugins: [dryingInk(1)],
    }),
  );
  stage.slider('drying time (s)', { min: 0.2, max: 4, step: 0.1, value: 1, onInput: (t) => engine.update({ plugins: [dryingInk(t)] }) });

  stage.say('style: (t) => colour at age frame.time − (start + duration·t)');
  return stage.dispose;
};

export default mount;
