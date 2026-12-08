// strokeGradientPlugin colors: each stroke runs through your own list of hex colours
import { strokeGradientPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The list is the whole gradient. Two colours blend along each stroke; more colours add stops.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';

  const colors = ['#ff3d81', '#ffc400', '#00c2ff'];
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Sunset ink',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [strokeGradientPlugin({ colors })],
    }),
  );

  colors.forEach((value, i) =>
    stage.color(`color ${i + 1}`, {
      value,
      onInput: (hex) => {
        colors[i] = hex;
        engine.update({ plugins: [strokeGradientPlugin({ colors: [...colors] })] });
      },
    }),
  );

  stage.say("strokeGradientPlugin({ colors: ['#ff3d81', '#ffc400', '#00c2ff'] })");
  return stage.dispose;
};

export default mount;
