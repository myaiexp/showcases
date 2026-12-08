// The vanilla guide's plugin example: a rainbow along each stroke and a cyan glow
import { glowPlugin, strokeGradientPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '44px' : '96px';
  container.style.textAlign = 'center';

  // Plugins run in the order listed: the gradient picks each stroke's paint, then the glow lights it.
  stage.own(
    new TegakiEngine(container, {
      text: 'Glowing rainbow',
      font: caveat,
      time: { mode: 'uncontrolled', speed: 1, loop: true },
      plugins: [strokeGradientPlugin(), glowPlugin({ radius: 0.1, color: '#00ccff' })],
    }),
  );

  stage.say('plugins: [strokeGradientPlugin(), glowPlugin({ radius: 0.1 })]');
  return stage.dispose;
};

export default mount;
