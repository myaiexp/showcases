// letter-spacing on the container moves the strokes as it would move the text
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Strokes, overlay text and wrapping all follow the same letter-spacing.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '40px' : '84px';
  stage.own(new TegakiEngine(container, { text: 'Spaced out', font: caveat, time: { mode: 'uncontrolled', loop: true } }));

  const setSpacing = (em: number): void => {
    container.style.letterSpacing = `${em}em`;
    stage.say(`container.style.letterSpacing = '${em.toFixed(2)}em'`);
  };
  stage.slider('letter-spacing (em)', { min: -0.08, max: 0.5, step: 0.01, value: 0.1, onInput: setSpacing });
  setSpacing(0.1);

  // A card has no slider: it sweeps the spacing itself.
  if (stage.preview) stage.every(150, (i) => setSpacing(0.2 + 0.25 * Math.sin(i / 7)));
  return stage.dispose;
};

export default mount;
