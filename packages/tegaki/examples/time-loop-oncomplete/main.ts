// loop restarts the timeline after loopGap; without it the engine stops and calls onComplete
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '40px' : '76px';
  const counts = { loop: 0, once: 0 };
  const report = (): void => {
    stage.info(`onComplete calls: loop ${counts.loop}, once ${counts.once}`);
    if (stage.preview) stage.say(`onComplete: loop ${counts.loop}, once ${counts.once}`);
  };

  const looping = stage.pane({ label: 'loop: true, loopGap: 1' });
  looping.style.fontSize = fontSize;
  stage.own(
    new TegakiEngine(looping, {
      text: 'Again',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 1 },
      onComplete: () => {
        counts.loop++;
        report();
      },
    }),
  );

  const finishing = stage.pane({ label: 'loop: false' });
  finishing.style.fontSize = fontSize;
  const once = stage.own(
    new TegakiEngine(finishing, {
      text: 'Once only',
      font: caveat,
      time: { mode: 'uncontrolled', loop: false },
      onComplete: () => {
        counts.once++;
        report();
      },
    }),
  );

  stage.button('once.restart()', { onClick: () => once.restart() });
  stage.every(5000, () => once.restart()); // the lower engine would otherwise sit finished
  report();
  return stage.dispose;
};

export default mount;
