// engine.seek(seconds | 'NN%') jumps an uncontrolled engine; engine.restart() starts over
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'seek() keeps the clock running from the new spot; pause first to hold it there.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '44px' : '90px';

  const engine = stage.own(new TegakiEngine(container, { text: 'Jump around', font: caveat, time: { mode: 'uncontrolled' } }));

  const seek = (to: `${number}%`): void => {
    engine.seek(to);
    stage.say(`engine.seek('${to}')`);
  };
  for (const pct of ['25%', '50%', '75%'] as const) stage.button(`seek('${pct}')`, { onClick: () => seek(pct) });
  stage.button('seek(1)', {
    onClick: () => {
      engine.seek(1);
      stage.say('engine.seek(1)  // one second in');
    },
  });
  stage.button('pause()', { onClick: () => engine.pause() });
  stage.button('restart()', {
    onClick: () => {
      engine.restart();
      stage.say('engine.restart()');
    },
  });
  stage.every(100, () => stage.info(`currentTime ${engine.currentTime.toFixed(2)}s of ${engine.duration.toFixed(2)}s`));

  // A card has no buttons: it hops around the timeline on its own.
  if (stage.preview) {
    const stops = ['60%', '20%', '90%', '0%'] as const;
    stage.every(1400, (i) => {
      const to = stops[i % stops.length]!;
      if (to === '0%') {
        engine.restart();
        stage.say('engine.restart()');
      } else seek(to);
    });
  }
  return stage.dispose;
};

export default mount;
