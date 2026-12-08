// taperPlugin startLength and endLength: the share of each stroke that thins toward its ends
import { TegakiEngine, taperPlugin } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: '0 leaves that end blunt; 1 thins the whole stroke toward it. A dot takes the width of a stroke’s middle.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';

  const taper = { startLength: 0.1, endLength: 0.5 };
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Tapered',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [taperPlugin(taper)],
    }),
  );
  const apply = (): void => engine.update({ plugins: [taperPlugin(taper)] });

  stage.slider('startLength', { min: 0, max: 1, step: 0.05, value: taper.startLength, onInput: (v) => ((taper.startLength = v), apply()) });
  stage.slider('endLength', { min: 0, max: 1, step: 0.05, value: taper.endLength, onInput: (v) => ((taper.endLength = v), apply()) });

  stage.say('taperPlugin({ startLength: 0.1, endLength: 0.5 })');
  return stage.dispose;
};

export default mount;
