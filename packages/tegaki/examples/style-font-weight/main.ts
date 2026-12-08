// font-weight picks a face only when the bundle has several; Caveat's has one, so nothing changes
import { bundleWeights, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '40px' : '80px';
  const make = (weight: number): HTMLElement => {
    const container = stage.pane({ label: `font-weight: ${weight}` });
    container.style.fontSize = fontSize;
    container.style.fontWeight = String(weight);
    stage.own(new TegakiEngine(container, { text: 'Weightless', font: caveat, time: { mode: 'uncontrolled', loop: true } }));
    return container;
  };
  make(400);
  const heavy = make(700);

  stage.slider('lower pane font-weight', {
    min: 100,
    max: 900,
    step: 100,
    value: 700,
    onInput: (w) => {
      heavy.style.fontWeight = String(w);
      stage.say(`font-weight: ${w}, the same strokes as 400`);
    },
  });
  stage.info(`bundleWeights(caveat) = [${bundleWeights(caveat).join(', ')}]: one face, so there is no bold to pick`);
  stage.say('font-weight: 400 against 700, both drawn from the one face');
  return stage.dispose;
};

export default mount;
