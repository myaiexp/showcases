// seed: fixed numbers draw the same text every time; 'random' picks a new one, readable from engine.seed
import { TegakiEngine, variationPlugin } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: "Roll draws 'random' again. Pin passes the number engine.seed picked back in as seed, which draws that version again." });
  const plugins = [variationPlugin({ amount: 1.6 })];

  const write = (label: string, seed: number | 'random') => {
    const box = stage.pane({ label });
    box.style.fontSize = stage.preview ? '30px' : '58px';
    return stage.own(new TegakiEngine(box, { text: 'Signed, Ada', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 }, plugins, seed }));
  };
  write('seed: 1', 1);
  write('seed: 2', 2);
  const lucky = write('seed: random', 'random');

  const readout = (): void => stage.info(`engine.seed of the random pane: ${lucky.seed}`);
  readout();
  stage.button('Roll', {
    onClick: () => {
      // Leaving 'random' and coming back makes the engine pick again.
      lucky.update({ seed: 0 });
      lucky.update({ seed: 'random' });
      readout();
    },
  });
  stage.button('Pin', { onClick: () => (lucky.update({ seed: lucky.seed }), readout()) });
  if (!stage.preview) stage.say("variationPlugin on the same text with seed: 1, 2 and 'random'");

  return stage.dispose;
};

export default mount;
