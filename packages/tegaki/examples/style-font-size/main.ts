// font-size on the container is the only size control: the engine re-measures when it changes
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Nothing here calls the engine: the slider only changes the container’s CSS.' });
  const container = stage.pane();
  stage.own(new TegakiEngine(container, { text: 'Size me', font: caveat, time: { mode: 'uncontrolled', loop: true } }));

  const setSize = (px: number): void => {
    container.style.fontSize = `${px}px`;
    stage.say(`container.style.fontSize = '${Math.round(px)}px'`);
  };
  stage.slider('font-size (px)', { min: 20, max: 180, step: 1, value: 80, onInput: setSize });
  setSize(stage.preview ? 40 : 80);

  // A card has no slider: it sweeps the size itself.
  if (stage.preview) stage.every(120, (i) => setSize(40 + 16 * Math.sin(i / 8)));
  return stage.dispose;
};

export default mount;
